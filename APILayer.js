
// APPLICATION ERRORS
//  1 — 400 — Missing a required parameter
//  2 — 400 — None of the required alternatives were supplied
//  3 — 400 — Mutually exclusive parameters were supplied together
//  4 — 403 — Insufficient permission
//  5 — 400 — Invalid request or parameter value
//  6 — 400 — Parameter has the wrong type

// API ERRORS
//  7 — 401 — Login required. No usable Bearer header was supplied.
//  8 — 401 — Invalid login token. Parsing or verification failed.
//  9 — 400 — Invalid ID in the URL path
// 10 — 500 — Unexpected server error

const HTTP_STATUS_BY_APP_ERROR = new Map([
    [1, 400], // Missing parameter
    [2, 400], // No alternative supplied
    [3, 400], // Conflicting parameters
    [4, 403], // Insufficient permission
    [5, 400], // Invalid request
    [6, 400], // Wrong type
    [8, 401]  // Invalid or inactive session
])

const express = require("express")
const application = require("./applicationLayer")

const api = express()
api.use(express.json())
api.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return sendResult(res, [1, 5, "Malformed JSON request body."])
    }
    return next(error)
})


const taskId = { intTaskID: "taskId" }
const categoryId = { intCategoryID: "categoryId" }
const loginFields = ["strUsername", "strEmail", "strPassword"]

register("post", "/accounts", application.createAccount, {
    publicRoute: true, body: loginFields, status: 201
})
register("post", "/login", application.login, {
    publicRoute: true, body: loginFields
})
register("post", "/logout", application.logout, { passToken: true })

register("get", "/boards", application.viewBoards, { key: "boards" })

register("post", "/tasks", application.createTask, {
    body: ["strName", "enumPrio", "strTaskDesc", "dateDueDate", "intCategoryID", "enumTab"],
    status: 201
})
register("post", "/tasks/:taskId/move", application.moveTask, {
    ids: taskId,
    body: ["intDestTabID", "intDestCategoryID"]
})
register("patch", "/tasks/:taskId", application.editTask, {
    ids: taskId,
    body: ["strNewName", "enumNewPrio", "strNewDesc", "dateNewDueDate", "intNewCategoryID"]
})
register("delete", "/tasks/:taskId", application.deleteTask, { ids: taskId })

register("get", "/categories", application.viewCategories, { key: "categories" })
register("post", "/categories", application.addCategory, {
    body: ["strCategoryName", "strColor"],
    status: 201
})
register("patch", "/categories/:categoryId", application.editCategory, {
    ids: categoryId,
    body: ["strNewName", "strColor"]
})
register("delete", "/categories/:categoryId", application.deleteCategory, {
    ids: categoryId
})
register("post", "/boards/rollover", application.rollOver, {
    body: ["enumOldBoard", "enumNewBoard"]
})

register("get", "/reports/progress", application.generateProgressReport, {
    query: ["dateStartDate", "dateEndDate"]
})
register("get", "/categories/:categoryId/permissions/me", application.getAuthorizationLevel, {
    ids: categoryId
})
register(
    "patch",
    "/categories/:categoryId/permissions/:collaboratorId",
    application.updateAuthorizationLevel,
    {
        ids: { ...categoryId, intCollaboratorID: "collaboratorId" },
        body: ["enumAuthorizationLevel"],
        actor: "intAuthorizerID"
    }
)

register("get", "/users/search",
    ({ q }) => application.getTopTenUsernamesByUsernameStart({ strUsernameStart: q }),
    { query: ["q"] }
)

register("get", "/users/lookup",
    ({ username }) => application.getUserIDByUsername({ strUsername: username }),
    { query: ["username"] }
)

register("get", "/me", application.getUserIDEmailAndUsernameByToken, { passToken: true })


//necessary functions

async function requireLogin(req, res, next) {
    try {
        const parsed = parseLoginToken(req.get("Authorization"))

        if (parsed[0] === 1) {
            return res.status(401).json(parsed)
        }

        const [failed, profile] = await application.getUserIDEmailAndUsernameByToken({
            intUserToken: parsed[1]
        })

        if (failed !== 0 || !Number.isSafeInteger(profile.userId) || profile.userId <= 0) {
            return res.status(401).json([1, 8, "Invalid login token"])
        }

        req.userId = profile.userId
    }
    catch {
        return res.status(500).json([1, 10, "Unexpected server error"])
    }

    next()
}

function sendResult(res, result, { status = 200 } = {}) {
    const [failed, code] = result

    if (failed === 0) {
        return res.status(status).json(result)
    }

    const httpStatus = HTTP_STATUS_BY_APP_ERROR.get(code)

    if (httpStatus === undefined) {
        return res.status(500).json([1, 10, "Unexpected server error"])
    }

    return res.status(httpStatus).json(result)
}

function register(method, path, action, options = {}) {
    const handler = (req, res) => handlerFunction(req, res, action, options)

    if (options.publicRoute || options.passToken) {
        api[method](path, handler)
    } 
    else {
        api[method](path, requireLogin, handler)
    }
}

//helpers

function parseLoginToken(header) {
    if (!header) {
        return [1, 7, "Login required"]
    }
    const text = (header).trim()
    const prefix = "bearer "

    if (!text.toLowerCase().startsWith(prefix)) {
        return [1, 7, "Login required"]
    }

    const rawToken = text.slice(prefix.length).trim()
    const token = Number(rawToken)

    if (!Number.isSafeInteger(token) || token < 0 || String(token) !== rawToken) {
        return [1, 8, "Invalid login token"]
    }

    return [0, token]
}

async function handlerFunction(req, res, action, options) {
    try {
        const {
            publicRoute = false,
            actor = "intUserID",
            body = [],
            query = [],
            ids = {}
        } = options

        const args = {}

        for (const field of body) {
            args[field] = req.body?.[field]
        }

        for (const field of query) {
            args[field] = req.query[field]
        }

        for (const [field, param] of Object.entries(ids)) {
            const id = parseStringIntoID(req.params[param])

            if (!Number.isSafeInteger(id) || id <= 0) {
                return res.status(400).json([1, 9, `Invalid ID for ${field}`])
            }

            args[field] = id
        }

        if (options.passToken) {
            const parsed = parseLoginToken(req.get("Authorization"))

            if (parsed[0] === 1) {
                return res.status(401).json(parsed)
            }

            args.intUserToken = parsed[1]
        }
        else if (!publicRoute) {
            args[actor] = req.userId
        }

        const result = await action(args)
        return sendResult(res, result, options)
    }
    catch {
        return res.status(500).json([1, 10, "Unexpected server error"])
    }
}

function parseStringIntoID(raw) {
    if (typeof raw !== "string" || raw.length === 0) {
        return NaN
    }

    const digits = "0123456789"

    for (const character of raw) {
        if (!digits.includes(character)) {
            return NaN
        }
    }

    return Number(raw)
}



module.exports = api