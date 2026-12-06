const boardTerms = new Set(['daily', 'weekly', 'monthly', 'long_term'])
const priorities = new Set(['low', 'medium', 'high'])

function invalid(message) {
    return [1, 5, message]
}

function isText(value, maximumLength) {
    return typeof value === 'string' && value.trim() !== '' && [...value].length <= maximumLength
}

function isCalendarDate(value) {
    if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false
    const date = new Date(value + 'T00:00:00.000Z')
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function validateAccount(username, email, password) {
    if (!isText(username, 30) || [...username].length < 3) {
        return invalid('Use a username between 3 and 30 characters.')
    }
    if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return invalid('Enter a valid email address.')
    }
    if ([...password].length < 8) return invalid('Use at least eight password characters.')
}

function validateOptionalIds(...values) {
    for (const value of values) {
        if (value == null) continue
        if (!Number.isInteger(value) || value <= 0 || value > 2147483647) {
            return invalid('Choose a valid task column or category.')
        }
    }
}

function validateTaskFields(name, priority, description, dueDate, categoryId) {
    if (name != null && !isText(name, 100)) return invalid('Use a task name of 1 to 100 characters.')
    if (priority != null && !priorities.has(priority)) return invalid('Choose a valid task priority.')
    if (description != null && (typeof description !== 'string' || [...description].length > 1000)) {
        return invalid('Use a description of at most 1,000 characters.')
    }
    if (dueDate != null && !isCalendarDate(dueDate)) return invalid('Enter a valid due date.')
    return validateOptionalIds(categoryId)
}

function validateCategoryFields(name, color) {
    if (name != null && !isText(name, 30)) return invalid('Use a category name of 1 to 30 characters.')
    if (color != null && !isText(color, 7)) return invalid('Enter a category color of at most 7 characters.')
}

function validateBoardTerm(term) {
    if (!boardTerms.has(term)) return invalid('Choose a valid board.')
}

function validateRollover(oldTerm, newTerm) {
    const invalidBoard = validateBoardTerm(oldTerm) || validateBoardTerm(newTerm)
    if (invalidBoard) return invalidBoard
    if (oldTerm === newTerm) return invalid('Choose a different destination board.')
}

function validateReportDates(startDate, endDate) {
    if (!isCalendarDate(startDate) || !isCalendarDate(endDate)) return invalid('Enter valid report dates.')
    if (startDate > endDate) return invalid('The start date must be on or before the end date.')
    if (endDate === '9999-12-31') return invalid('Choose an earlier end date.')
}

module.exports = {
    validateAccount,
    validateOptionalIds,
    validateTaskFields,
    validateCategoryFields,
    validateBoardTerm,
    validateRollover,
    validateReportDates
}
