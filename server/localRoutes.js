const express = require('express')
const { RequestError, invalid, itemID, taskFields, categoryFields,
    validateBoard, validateStatus, validateRollover, validateReportDates } = require('./validation')

function requireJSON(req, res, next) {
    if (['POST', 'PUT'].includes(req.method) && !req.is('application/json')) {
        return next(new RequestError(415, 6, 'JSON request required'))
    }
    next()
}

function jsonBody(req, res, next) {
    if (['POST', 'PUT'].includes(req.method)
        && (!req.body || Array.isArray(req.body) || typeof req.body !== 'object')) {
        invalid('JSON object required')
    }
    next()
}

function localRoutes(store) {
    const router = express.Router()
    router.use(requireJSON, express.json({ limit: '16kb' }), jsonBody)
    router.get('/workspace', (req, res) => res.json([0, store.workspace()]))

    router.post('/tasks', (req, res) => {
        const { board } = req.body
        validateBoard(board)
        const taskID = store.createTask({ ...taskFields(req.body), board })
        res.status(201).json([0, taskID])
    })
    router.put('/tasks/:id', (req, res) => {
        store.editTask(itemID(req.params.id), taskFields(req.body))
        res.json([0])
    })
    router.put('/tasks/:id/status', (req, res) => {
        const { status } = req.body
        validateStatus(status)
        store.moveTask(itemID(req.params.id), status)
        res.json([0])
    })
    router.delete('/tasks/:id', (req, res) => {
        store.deleteTask(itemID(req.params.id))
        res.json([0])
    })

    router.post('/categories', (req, res) => {
        res.status(201).json([0, store.createCategory(categoryFields(req.body))])
    })
    router.put('/categories/:id', (req, res) => {
        store.editCategory(itemID(req.params.id), categoryFields(req.body))
        res.json([0])
    })
    router.delete('/categories/:id', (req, res) => {
        store.deleteCategory(itemID(req.params.id))
        res.json([0])
    })

    router.post('/boards/rollover', (req, res) => {
        const { from, to } = req.body
        validateRollover(from, to)
        store.rollOver(from, to)
        res.json([0])
    })
    router.get('/reports/progress', (req, res) => {
        const { start, end } = req.query
        validateReportDates(start, end)
        res.json([0, store.progressReport(start, end)])
    })
    router.use((req, res) => res.status(404).json([1, 9, 'Item unavailable']))
    router.use((error, req, res, next) => {
        if (res.headersSent) return next(error)
        if (error instanceof RequestError) return res.status(error.status).json([1, error.code, error.message])
        if (error.type === 'entity.parse.failed') return res.status(400).json([1, 5, 'Invalid JSON'])
        if (error.type === 'entity.too.large') return res.status(413).json([1, 6, 'Request too large'])
        if (error.status === 400) return res.status(400).json([1, 5, 'Invalid request'])
        if (error.status === 415) return res.status(415).json([1, 6, 'Unsupported request format'])
        console.error(error)
        res.status(500).json([1, 10, 'Local app unavailable'])
    })
    return router
}

module.exports = { localRoutes }
