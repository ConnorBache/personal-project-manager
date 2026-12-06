const boardTerms = new Set(['daily', 'weekly', 'monthly', 'long_term'])
const priorities = new Set(['low', 'medium', 'high'])
const statuses = new Set(['new', 'in_progress', 'done'])

class RequestError extends Error {
    constructor(status, code, message) {
        super(message)
        this.status = status
        this.code = code
    }
}

function invalid(message) {
    throw new RequestError(400, 5, message)
}

function unavailable(message) {
    throw new RequestError(404, 9, message)
}

function isText(value, maximumLength) {
    return typeof value === 'string' && value.trim() !== '' && [...value].length <= maximumLength
}

function isCalendarDate(value) {
    if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false
    const date = new Date(value + 'T00:00:00.000Z')
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function itemID(value) {
    const id = typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : value
    if (!Number.isSafeInteger(id) || id < 1) invalid('Invalid item ID')
    return id
}

function taskFields({ name, priority, description = null, dueDate = null, catID = null }) {
    if (!isText(name, 100)) invalid('Use a task name of 1 to 100 characters')
    if (!priorities.has(priority)) invalid('Choose a valid task priority')
    if (description != null && (typeof description !== 'string' || [...description].length > 1000)) {
        invalid('Use a description of at most 1,000 characters')
    }
    if (dueDate != null && !isCalendarDate(dueDate)) invalid('Enter a valid due date')
    if (catID != null && (!Number.isSafeInteger(catID) || catID < 1)) invalid('Choose a valid category')
    return { name: name.trim(), priority, description, dueDate, catID }
}

function categoryFields({ name, color }) {
    if (!isText(name, 30)) invalid('Use a category name of 1 to 30 characters')
    if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)) invalid('Choose a valid category color')
    return { name: name.trim(), color }
}

function validateBoard(board) {
    if (!boardTerms.has(board)) invalid('Choose a valid board')
}

function validateStatus(status) {
    if (!statuses.has(status)) invalid('Choose a valid task column')
}

function validateRollover(from, to) {
    validateBoard(from)
    validateBoard(to)
    if (from === to) invalid('Choose a different destination board')
}

function validateReportDates(start, end) {
    if (!isCalendarDate(start) || !isCalendarDate(end)) invalid('Enter valid report dates')
    if (start > end) invalid('The start date must be on or before the end date')
    if (end === '9999-12-31') invalid('Choose an earlier end date')
}

module.exports = {
    boardTerms, RequestError, invalid, unavailable, itemID, taskFields, categoryFields,
    validateBoard, validateStatus, validateRollover, validateReportDates,
}
