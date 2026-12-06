const express = require('express')
const { spawn } = require('node:child_process')
const { existsSync, mkdirSync } = require('node:fs')
const { homedir } = require('node:os')
const { dirname, join, resolve } = require('node:path')
const { localRoutes } = require('./localRoutes')
const { openWorkspace } = require('./localStore')

const host = '127.0.0.1'
const clientDir = join(__dirname, '../client/dist')

function dataDirectory() {
    if (process.env.PPM_DATA_DIR) return resolve(process.env.PPM_DATA_DIR)
    if (process.platform === 'win32') {
        return join(process.env.LOCALAPPDATA || join(homedir(), 'AppData', 'Local'), 'Personal Project Manager')
    }
    if (process.platform === 'darwin') return join(homedir(), 'Library', 'Application Support', 'Personal Project Manager')
    return join(process.env.XDG_DATA_HOME || join(homedir(), '.local', 'share'), 'personal-project-manager')
}

function localRequestsOnly(req, res, next) {
    const requestHost = req.get('host')
    if (!/^(127\.0\.0\.1|localhost):\d+$/.test(requestHost)) {
        return res.status(403).json([1, 4, 'Local requests only'])
    }
    res.set({
        'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'",
        'Cross-Origin-Resource-Policy': 'same-origin',
        'X-Content-Type-Options': 'nosniff',
    })
    next()
}

function sameOriginAPI(req, res, next) {
    const origin = req.get('origin')
    if ((origin && origin !== 'http://' + req.get('host')) || req.get('sec-fetch-site') === 'cross-site') {
        return res.status(403).json([1, 4, 'Cross-site request blocked'])
    }
    res.set('Cache-Control', 'no-store')
    next()
}

function startLocalApp({ databaseFile, port }) {
    if (!existsSync(join(clientDir, 'index.html'))) throw new Error('Build the app with npm run build first')
    mkdirSync(dirname(databaseFile), { recursive: true })
    const store = openWorkspace(databaseFile)
    const app = express()
    app.disable('x-powered-by')
    app.use(localRequestsOnly)
    app.use('/api', sameOriginAPI, localRoutes(store))
    app.use(express.static(clientDir, { dotfiles: 'deny' }))

    const server = app.listen(port, host)
    server.once('close', () => store.close())
    server.once('error', () => { if (!server.listening) store.close() })
    return server
}

function openBrowser(url) {
    const [command, args] = {
        win32: ['rundll32.exe', ['url.dll,FileProtocolHandler', url]],
        darwin: ['open', [url]],
    }[process.platform] ?? ['xdg-open', [url]]
    const browser = spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: true })
    browser.on('error', () => console.error('Open the address above in your browser'))
    browser.unref()
}

if (require.main === module) {
    try {
        const port = Number(process.env.PPM_PORT ?? 4173)
        if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Set PPM_PORT to a valid port')
        const databaseFile = join(dataDirectory(), 'ppm.sqlite')
        const server = startLocalApp({ databaseFile, port })
        server.once('listening', () => {
            const url = 'http://' + host + ':' + port + '/'
            console.log('Personal Project Manager is running at ' + url)
            if (process.argv.includes('--open')) openBrowser(url)
        })
        server.once('error', error => {
            console.error(error.code === 'EADDRINUSE'
                ? 'Port ' + port + ' is already in use. Open an existing PPM window or set PPM_PORT.'
                : error.message)
            process.exitCode = 1
        })
    } catch (error) {
        console.error(error.message)
        process.exitCode = 1
    }
}

module.exports = { startLocalApp }
