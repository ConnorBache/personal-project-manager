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

async function request(method, path, { intUserToken, body, signal } = {}) {
    const headers = {}

    if (intUserToken != null) {
        headers.Authorization = `Bearer ${intUserToken}`
    }

    if (body !== undefined) {
        headers["Content-Type"] = "application/json"
    }

    const response = await fetch(path, {
        method,
        headers,
        signal,
        body: body === undefined ? undefined : JSON.stringify(body)
    })

    // Read the server's tuple even on 400, 401, and 403.
    return response.json()
}

function withQuery(path, values) {
    const query = new URLSearchParams()

    for (const [key, value] of Object.entries(values)) {
        if (value != null) query.set(key, value)
    }

    const search = query.toString()
    return search ? `${path}?${search}` : path
}

const taskPath = (id) => `/tasks/${encodeURIComponent(id)}`
const categoryPath = (id) => `/categories/${encodeURIComponent(id)}`

//CLIENT START READING

export function createAccountAPI({ strUsername, strEmail, strPassword }) {
    return request("POST", "/accounts", {
        body: { strUsername, strEmail, strPassword }
    })
}

export function loginAPI({ strUsername, strEmail, strPassword }) {
    return request("POST", "/login", {
        body: { strUsername, strEmail, strPassword }
    })
}

export function logoutAPI({ intUserToken }) {
    return request("POST", "/logout", { intUserToken, signal: AbortSignal.timeout(10_000) })
}

export function viewBoardsAPI({ intUserToken }) {
    return request("GET", "/boards", { intUserToken })
}

export function createTaskAPI({
    intUserToken, strName, enumPrio, strTaskDesc, dateDueDate, intCategoryID, enumTab
}) {
    return request("POST", "/tasks", {
        intUserToken,
        body: { strName, enumPrio, strTaskDesc, dateDueDate, intCategoryID, enumTab }
    })
}

export function moveTaskAPI({ intUserToken, intTaskID, intDestTabID, intDestCategoryID }) {
    return request("POST", `${taskPath(intTaskID)}/move`, {
        intUserToken,
        body: { intDestTabID, intDestCategoryID }
    })
}

export function editTaskAPI({
    intUserToken, intTaskID, strNewName, enumNewPrio, strNewDesc, dateNewDueDate, intNewCategoryID
}) {
    return request("PATCH", taskPath(intTaskID), {
        intUserToken,
        body: { strNewName, enumNewPrio, strNewDesc, dateNewDueDate, intNewCategoryID }
    })
}

export function deleteTaskAPI({ intUserToken, intTaskID }) {
    return request("DELETE", taskPath(intTaskID), { intUserToken })
}

export function viewCategoriesAPI({ intUserToken }) {
    return request("GET", "/categories", { intUserToken })
}

export function addCategoryAPI({ intUserToken, strCategoryName, strColor }) {
    return request("POST", "/categories", {
        intUserToken,
        body: { strCategoryName, strColor }
    })
}

export function editCategoryAPI({ intUserToken, intCategoryID, strColor, strNewName }) {
    return request("PATCH", categoryPath(intCategoryID), {
        intUserToken,
        body: { strColor, strNewName }
    })
}

export function deleteCategoryAPI({ intUserToken, intCategoryID }) {
    return request("DELETE", categoryPath(intCategoryID), { intUserToken })
}

export function rollOverAPI({ intUserToken, enumOldBoard, enumNewBoard }) {
    return request("POST", "/boards/rollover", {
        intUserToken,
        body: { enumOldBoard, enumNewBoard }
    })
}

export function generateProgressReportAPI({ intUserToken, dateStartDate, dateEndDate }) {
    const path = withQuery("/reports/progress", { dateStartDate, dateEndDate })
    return request("GET", path, { intUserToken })
}

export function getAuthorizationLevelAPI({ intUserToken, intCategoryID }) {
    return request("GET", `${categoryPath(intCategoryID)}/permissions/me`, { intUserToken })
}

export function updateAuthorizationLevelAPI({
    intUserToken, intCollaboratorID, enumAuthorizationLevel, intCategoryID
}) {
    const path = `${categoryPath(intCategoryID)}/permissions/${encodeURIComponent(intCollaboratorID)}`
    return request("PATCH", path, {
        intUserToken,
        body: { enumAuthorizationLevel }
    })
}

export function getTopTenUsernamesByUsernameStart({ intUserToken, strUsernameStart }) {
    const path = withQuery("/users/search", { q: strUsernameStart })
    return request("GET", path, { intUserToken })
}

export function getUserIDByUsername({ intUserToken, strUsername }) {
    const path = withQuery("/users/lookup", { username: strUsername })
    return request("GET", path, { intUserToken })
}

export function getUserIDEmailAndUsernameByToken({ intUserToken }) {
    return request("GET", "/me", { intUserToken })
}