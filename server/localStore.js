const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { DatabaseSync } = require('node:sqlite')
const { boardTerms, invalid, unavailable } = require('./validation')

const schema = readFileSync(join(__dirname, '../db/local-schema.sql'), 'utf8')
const reportQuery = readFileSync(join(__dirname, '../db/local-progress-report.sql'), 'utf8')

function openWorkspace(filename) {
    const db = new DatabaseSync(filename, { timeout: 5000 })
    db.exec('PRAGMA foreign_keys = ON')
    db.exec(schema)

    function transaction(work) {
        db.exec('BEGIN IMMEDIATE')
        try {
            const result = work()
            db.exec('COMMIT')
            return result
        } catch (error) {
            db.exec('ROLLBACK')
            throw error
        }
    }

    function workspace() {
        const categories = db.prepare('SELECT * FROM category ORDER BY name').all()
        const tasks = db.prepare(`
            SELECT task.*, category.name AS categoryName, category.color
            FROM task LEFT JOIN category USING (catID)
            ORDER BY taskID
        `).all()
        const boards = [...boardTerms].map(term => ({
            term,
            tasks: tasks.filter(task => task.board === term),
        }))
        return { boards, categories }
    }

    function requireCategory(catID) {
        if (catID != null && !db.prepare('SELECT catID FROM category WHERE catID = ?').get(catID)) {
            unavailable('Category unavailable')
        }
    }

    function createTask({ name, priority, description, dueDate, catID, board }) {
        return transaction(() => {
            requireCategory(catID)
            return db.prepare(`
                INSERT INTO task (name, priority, description, dueDate, catID, board, createdBoard)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(name, priority, description, dueDate, catID, board, board).lastInsertRowid
        })
    }

    function editTask(taskID, { name, priority, description, dueDate, catID }) {
        return transaction(() => {
            requireCategory(catID)
            const { changes } = db.prepare(`
                UPDATE task SET name = ?, priority = ?, description = ?, dueDate = ?, catID = ?
                WHERE taskID = ?
            `).run(name, priority, description, dueDate, catID, taskID)
            if (!changes) unavailable('Task unavailable')
        })
    }

    function moveTask(taskID, status) {
        transaction(() => {
            const task = db.prepare('SELECT board, status FROM task WHERE taskID = ?').get(taskID)
            if (!task) unavailable('Task unavailable')
            if (task.status === status) return
            db.prepare(`
                INSERT INTO taskMove (taskID, fromBoard, fromStatus, toBoard, toStatus)
                VALUES (?, ?, ?, ?, ?)
            `).run(taskID, task.board, task.status, task.board, status)
            db.prepare('UPDATE task SET status = ? WHERE taskID = ?').run(status, taskID)
        })
    }

    function deleteTask(taskID) {
        if (!db.prepare('DELETE FROM task WHERE taskID = ?').run(taskID).changes) unavailable('Task unavailable')
    }

    function writeCategory(query, ...parameters) {
        try {
            return db.prepare(query).run(...parameters)
        } catch (error) {
            if (error.errcode === 2067) invalid('Category name already in use')
            throw error
        }
    }

    function createCategory({ name, color }) {
        return writeCategory('INSERT INTO category (name, color) VALUES (?, ?)', name, color).lastInsertRowid
    }

    function editCategory(catID, { name, color }) {
        const { changes } = writeCategory('UPDATE category SET name = ?, color = ? WHERE catID = ?', name, color, catID)
        if (!changes) unavailable('Category unavailable')
    }

    function deleteCategory(catID) {
        if (!db.prepare('DELETE FROM category WHERE catID = ?').run(catID).changes) unavailable('Category unavailable')
    }

    function rollOver(from, to) {
        transaction(() => {
            db.prepare(`
                INSERT INTO taskMove (taskID, fromBoard, fromStatus, toBoard, toStatus)
                SELECT taskID, board, status, ?, status FROM task WHERE board = ? AND status <> 'done'
            `).run(to, from)
            db.prepare("UPDATE task SET board = ? WHERE board = ? AND status <> 'done'").run(to, from)
        })
    }

    function progressReport(startDate, endDate) {
        const dayAfterEnd = new Date(endDate + 'T00:00:00')
        dayAfterEnd.setDate(dayAfterEnd.getDate() + 1)
        return db.prepare(reportQuery).all({
            $start: new Date(startDate + 'T00:00:00').toISOString(),
            $end: dayAfterEnd.toISOString(),
            $endDate: endDate,
        })
    }

    return {
        close: () => db.close(),
        workspace,
        createTask, editTask, moveTask, deleteTask,
        createCategory, editCategory, deleteCategory,
        rollOver, progressReport,
    }
}

module.exports = { openWorkspace }
