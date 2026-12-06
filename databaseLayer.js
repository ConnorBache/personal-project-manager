const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const mysql = require('mysql2/promise')
const { groupBoardRows } = require('./server/boardRows')
const { hashPassword, passwordMatches, createLoginToken, hashLoginToken } = require('./server/credentials')

const publicKeyFile = process.env.DB_SERVER_PUBLIC_KEY
const database = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    serverPublicKey: publicKeyFile ? readFileSync(publicKeyFile) : undefined,
    database: process.env.DB_NAME || 'ppm',
    dateStrings: true,
    decimalNumbers: true
})

const queryDirectory = join(__dirname, 'db', 'queries')
const loadedQueries = new Map()

async function runQuery(filename, parameters, connection = database) {
    if (!loadedQueries.has(filename)) {
        const sql = readFileSync(join(queryDirectory, filename), 'utf8')
        loadedQueries.set(filename, sql)
    }
    const [result] = await connection.execute(loadedQueries.get(filename), parameters)
    return result
}

async function inTransaction(operation) {
    const connection = await database.getConnection()
    try {
        await connection.beginTransaction()
        const result = await operation(connection)
        if (result[0] === 0) await connection.commit()
        else await connection.rollback()
        return result
    } catch (error) {
        await connection.rollback()
        throw error
    } finally {
        connection.release()
    }
}

async function queryRows(filename, parameters) {
    return [0, await runQuery(filename, parameters)]
}

async function queryPermission(filename, parameters) {
    const [row] = await runQuery(filename, parameters)
    return [0, row?.permission ?? 'N']
}

async function writeResult(operation, duplicateMessage) {
    try {
        return await operation()
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY' && duplicateMessage) return [1, 5, duplicateMessage]
        throw error
    }
}

async function changeRow(filename, parameters, id, duplicateMessage) {
    return writeResult(async () => {
        const result = await runQuery(filename, parameters)
        if (result.affectedRows === 0) return [1, 4, 'You cannot change this item.']
        return [0, id]
    }, duplicateMessage)
}

async function writeTaskMove(connection, task) {
    await runQuery('move_task.sql', [task.newTabID, task.newCategoryID, task.taskID], connection)
    if (task.oldTabID !== task.newTabID) {
        const parameters = [task.taskID, task.oldTabID, task.newTabID]
        await runQuery('record_task_move.sql', parameters, connection)
    }
}

async function dbCreateTask(userId, name, priority, description, dueDate, categoryId, boardTerm) {
    const parameters = [name, priority, description, dueDate, userId, boardTerm, categoryId]
    const result = await runQuery('create_task.sql', parameters)
    if (result.affectedRows === 0) {
        if (categoryId != null) return [1, 4, 'You cannot create a task on that board with that category.']
        return [1, 5, 'The board was not found.']
    }
    return [0, result.insertId]
}

async function dbViewBoards(userId) {
    const rows = await runQuery('view_board.sql', [userId, userId, userId])
    // view_board.sql leaves out another owner's columns that hold no task shared with this user.
    // Rerun it as each such owner to get those column IDs; the owner's other tasks are dropped here.
    const visibleBoards = new Set(rows.map(row => row.boardID))
    const otherOwners = new Set(rows.map(row => row.ownerID).filter(ownerID => ownerID !== userId))
    const columns = []
    for (const ownerID of otherOwners) {
        const ownerRows = await runQuery('view_board.sql', [userId, ownerID, userId])
        for (const { boardID, term, tabID, status } of ownerRows) {
            if (visibleBoards.has(boardID)) columns.push({ boardID, ownerID, term, tabID, status, taskID: null })
        }
    }
    return [0, groupBoardRows([...columns, ...rows])]
}

function dbMoveTask(userId, taskId, destinationTabId, destinationCategoryId) {
    return inTransaction(async connection => {
        const parameters = [userId, taskId, destinationTabId, destinationCategoryId]
        const [task] = await runQuery('lock_task_move.sql', parameters, connection)
        if (!task) return [1, 4, 'You cannot move this task to that destination.']
        await writeTaskMove(connection, task)
        return [0, taskId]
    })
}

function dbEditTask(userId, taskId, name, priority, description, dueDate, categoryId) {
    const parameters = [
        userId, taskId, categoryId ?? null, categoryId !== undefined,
        name ?? null, priority ?? null,
        description !== undefined, description ?? null,
        dueDate !== undefined, dueDate ?? null
    ]
    return changeRow('edit_task.sql', parameters, taskId)
}

function dbDeleteTask(userId, taskId) {
    return changeRow('delete_task.sql', [userId, taskId, userId, userId], taskId)
}

async function createAccount(username, email, password) {
    const passwordHash = await hashPassword(password)
    return writeResult(() => inTransaction(async connection => {
        const account = await runQuery('create_account.sql', [username, email, passwordHash], connection)
        await runQuery('create_account_boards.sql', [account.insertId], connection)
        await runQuery('create_account_tabs.sql', [account.insertId], connection)
        return [0, account.insertId]
    }), 'That username or email is already in use.')
}

async function login(username, email, password) {
    const [user] = await runQuery('find_login_user.sql', [username, email])
    const validPassword = user && await passwordMatches(password, user.passwordHash)
    if (!validPassword) {
        return [1, 4, 'Invalid credentials.']
    }
    const token = createLoginToken()
    await runQuery('create_session.sql', [hashLoginToken(token), user.userID])
    return [0, token]
}

async function logout(token) {
    await runQuery('deactivate_session.sql', [hashLoginToken(token)])
    return [0]
}

function viewCategories(userId) {
    return queryRows('manage_categories.sql', [userId, userId])
}

function addCategories(userId, name, color) {
    return writeResult(async () => {
        const result = await runQuery('create_category.sql', [userId, name, color])
        return [0, result.insertId]
    }, 'That category name is already in use.')
}

function editCategories(userId, categoryId, color, name) {
    const parameters = [userId, color, name, categoryId, userId]
    return changeRow('edit_category.sql', parameters, categoryId, 'That category name is already in use.')
}

function deleteCategories(userId, categoryId) {
    return changeRow('delete_category.sql', [categoryId, userId], categoryId)
}

function rollOver(userId, oldBoardTerm, newBoardTerm) {
    return inTransaction(async connection => {
        const parameters = [userId, oldBoardTerm, newBoardTerm]
        const rows = await runQuery('rollover.sql', parameters, connection)
        if (rows.length === 0) return [1, 5, 'The source or destination board was not found.']
        const tasks = rows.filter(task => task.taskID !== null)
        for (const task of tasks) await writeTaskMove(connection, task)
        return [0, tasks.length]
    })
}

function generateProgressReport(userId, startDate, endDate) {
    return queryRows('progress_report.sql', [userId, startDate, endDate])
}

function getAuthorizationLevelByCategory(userId, categoryId) {
    return queryPermission('category_permission.sql', [userId, userId, categoryId])
}

function getAuthorizationLevelByTask(userId, taskId) {
    return queryPermission('task_permission.sql', [userId, userId, userId, taskId])
}

function getAuthorizationLevelByBoard(userId, boardId) {
    return queryPermission('board_permission.sql', [userId, boardId])
}

function updateAuthorizationLevel(authorizerId, collaboratorId, level, categoryId) {
    return inTransaction(async connection => {
        const parameters = [authorizerId, collaboratorId, level, categoryId]
        const [category] = await runQuery('lock_permission_change.sql', parameters, connection)
        if (!category) return [1, 4, 'You cannot change this collaborator’s permission.']

        if (level === 'N') {
            await runQuery('revoke_permission.sql', [collaboratorId, categoryId], connection)
        } else {
            await runQuery('grant_permission.sql', [collaboratorId, categoryId, level, level], connection)
        }
        return [0, level]
    })
}

async function getTopTenUsernamesByUsernameStart(prefix) {
    const rows = await runQuery('search_usernames.sql', [prefix, prefix])
    return [0, rows.map(row => row.username)]
}

async function getUserIDByUsername(username) {
    const [user] = await runQuery('find_user_id.sql', [username])
    if (!user) return [1, 5, 'User was not found.']
    return [0, user.userID]
}

async function getUserIDEmailAndUsernameByToken(token) {
    const [user] = await runQuery('find_session_user.sql', [hashLoginToken(token)])
    if (!user) return [1, 8, 'Invalid or expired session.']
    return [0, user]
}

module.exports = {
    dbCreateTask,
    dbViewBoards,
    dbMoveTask,
    dbEditTask,
    dbDeleteTask,
    createAccount,
    login,
    logout,
    viewCategories,
    addCategories,
    editCategories,
    deleteCategories,
    rollOver,
    generateProgressReport,
    getAuthorizationLevelByCategory,
    getAuthorizationLevelByTask,
    getAuthorizationLevelByBoard,
    updateAuthorizationLevel,
    getTopTenUsernamesByUsernameStart,
    getUserIDByUsername,
    getUserIDEmailAndUsernameByToken
}
