const assert = require('node:assert/strict')
const { once } = require('node:events')
const { mkdtempSync, rmSync } = require('node:fs')
const { request } = require('node:http')
const { tmpdir } = require('node:os')
const { join } = require('node:path')
const { DatabaseSync } = require('node:sqlite')
const { test } = require('node:test')
const { startLocalApp } = require('./localApp')
const { openWorkspace } = require('./localStore')

function temporaryDatabase(t) {
    const dir = mkdtempSync(join(tmpdir(), 'ppm-local-test-'))
    t.after(() => rmSync(dir, { force: true, recursive: true }))
    return join(dir, 'test.sqlite')
}

async function listen(filename) {
    const server = startLocalApp({ databaseFile: filename, port: 0 })
    await once(server, 'listening')
    assert.equal(server.address().address, '127.0.0.1')
    const baseURL = 'http://127.0.0.1:' + server.address().port
    return { server, baseURL }
}

function stop(server) {
    return new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve())
    })
}

async function api(baseURL, path, { method = 'GET', body, expected = 200, headers = {} } = {}) {
    const response = await fetch(baseURL + '/api' + path, {
        method,
        headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
    })
    assert.equal(response.status, expected, method + ' ' + path)
    assert.match(response.headers.get('content-type'), /application\/json/)
    const payload = await response.json()
    assert.equal(payload[0], expected < 400 ? 0 : 1)
    return payload[1]
}

function checkHost(baseURL) {
    return new Promise((resolve, reject) => {
        const httpRequest = request(baseURL + '/api/workspace', { headers: { Host: 'not-loopback.test' } }, response => {
            response.resume()
            resolve(response.statusCode)
        })
        httpRequest.on('error', reject)
        httpRequest.end()
    })
}

test('loopback API works without credentials and retains changes after restart', async t => {
    const filename = temporaryDatabase(t)
    let { server, baseURL } = await listen(filename)
    try {
        const html = await fetch(baseURL + '/')
        assert.equal(html.status, 200)
        assert.match(await html.text(), /Personal Project Manager/)
        assert.equal(await checkHost(baseURL), 403)

        const data = await api(baseURL, '/workspace')
        assert.deepEqual(data.boards.map(board => board.term), ['daily', 'weekly', 'monthly', 'long_term'])
        assert.deepEqual(data.categories, [])
        await api(baseURL, '/login', { method: 'POST', body: {}, expected: 404 })
        const invalidJson = await fetch(baseURL + '/api/tasks', {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{',
        })
        assert.equal(invalidJson.status, 400)
        assert.deepEqual(await invalidJson.json(), [1, 5, 'Invalid JSON'])

        const category = { name: 'Operations', color: '#334455' }
        await api(baseURL, '/categories', { method: 'POST', body: category, expected: 403,
            headers: { Origin: 'https://example.test' } })
        await api(baseURL, '/categories', { method: 'POST', body: category, expected: 415,
            headers: { 'Content-Type': 'text/plain' } })
        const catID = await api(baseURL, '/categories', { method: 'POST', body: category, expected: 201 })
        await api(baseURL, '/categories', { method: 'POST', body: { ...category, name: 'OPERATIONS' }, expected: 400 })
        await api(baseURL, '/categories/' + catID, { method: 'PUT', body: { ...category, name: 'Ops' } })

        const fields = { name: 'Release checklist', board: 'daily', priority: 'medium', catID }
        await api(baseURL, '/tasks', { method: 'POST', body: { ...fields, catID: 100 }, expected: 404 })
        await api(baseURL, '/tasks', { method: 'POST', body: { ...fields, dueDate: '2026-02-30' }, expected: 400 })
        const id = await api(baseURL, '/tasks', { method: 'POST', body: fields, expected: 201 })
        await api(baseURL, '/tasks/' + id, { method: 'PUT', body: { ...fields, description: 'Update dependencies' } })
        await api(baseURL, '/tasks/' + id + '/status', { method: 'PUT', body: { status: 'in_progress' } })
        await api(baseURL, '/boards/rollover', { method: 'POST', body: { from: 'daily', to: 'weekly' } })
        await stop(server)
        const restarted = await listen(filename)
        server = restarted.server
        baseURL = restarted.baseURL

        const [daily, weekly] = (await api(baseURL, '/workspace')).boards
        assert.equal(daily.tasks.length, 0)
        const [task] = weekly.tasks
        assert.equal(task.taskID, id)
        assert.equal(task.status, 'in_progress')
        assert.equal(task.categoryName, 'Ops')
        assert.equal(task.description, 'Update dependencies')
        await api(baseURL, '/categories/' + catID, { method: 'DELETE' })
        assert.equal((await api(baseURL, '/workspace')).boards[1].tasks[0].catID, null)
        await api(baseURL, '/tasks/' + id, { method: 'DELETE' })
        await api(baseURL, '/tasks/' + id + '/status', { method: 'PUT', body: { status: 'done' }, expected: 404 })
    } finally {
        if (server.listening) await stop(server)
    }
})

test('historical reports count status and board at each date cutoff', t => {
    const filename = temporaryDatabase(t)
    const store = openWorkspace(filename)
    const timestamps = new DatabaseSync(filename)
    const utc = (date, time) => new Date(date + 'T' + time).toISOString()

    try {
        const catID = store.createCategory({ name: 'Product', color: '#334455' })
        const fields = { priority: 'medium', catID, board: 'daily', description: null, dueDate: '2026-11-01' }
        const task = store.createTask({ ...fields, name: 'Finish twice' })
        const overdue = store.createTask({ ...fields, name: 'Roll over' })
        timestamps.prepare('UPDATE task SET createdAt = ?').run(utc('2026-10-31', '23:59:00'))
        store.moveTask(task, 'done')
        store.moveTask(task, 'in_progress')
        store.rollOver('daily', 'weekly')
        store.moveTask(task, 'done')
        store.moveTask(task, 'done')

        const moves = timestamps.prepare('SELECT moveID, taskID FROM taskMove ORDER BY moveID').all()
        assert.equal(moves.length, 5)
        const times = [utc('2026-11-01', '01:15:00'), utc('2026-11-02', '09:00:00'),
            utc('2026-11-02', '09:05:00'), utc('2026-11-02', '09:05:00'), utc('2026-11-02', '10:00:00')]
        const setMove = timestamps.prepare('UPDATE taskMove SET movedAt = ? WHERE moveID = ?')
        moves.forEach(({ moveID }, index) => setMove.run(times[index], moveID))
        assert.equal(moves.filter(move => move.taskID === overdue).length, 1)

        const first = Array.from(store.progressReport('2026-10-31', '2026-11-01'), row => ({ ...row }))
        assert.deepEqual(first, [{
            catID, catName: 'Product', boardTerm: 'daily', tasksCreated: 2, tasksFinished: 1,
            tasksOverdue: 1, percentFinished: 50,
        }])
        const next = Array.from(store.progressReport('2026-11-02', '2026-11-02'), row => ({ ...row }))
        assert.deepEqual(next, [{
            catID, catName: 'Product', boardTerm: 'weekly', tasksCreated: 0, tasksFinished: 1,
            tasksOverdue: 1, percentFinished: null,
        }])
    } finally {
        timestamps.close()
        store.close()
    }
})
