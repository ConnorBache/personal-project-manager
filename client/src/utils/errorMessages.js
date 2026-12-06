// Turns a failed reply [1, code, message] into text for the user.
// Codes 4 and 5 already carry messages written for users, so those pass through.
const MESSAGES = {
  1: 'Some required information is missing. Fill in every required field and try again.',
  2: 'Some required information is missing. Fill in every required field and try again.',
  3: 'The request had conflicting values. Check the form and try again.',
  6: 'Something in the form has the wrong format. Check it and try again.',
  7: 'Please log in to continue.',
  8: 'Your session has expired. Log out from the Account menu and log in again.',
  9: 'That item could not be found. Refresh the page and try again.',
  10: 'The server or its database is not responding. Try again in a moment.',
}

export const SERVER_UNREACHABLE = "Could not reach the server. Check that it's running and try again."

export function errorMessage(code, message) {
  // The app layer's permission-check message is written for developers.
  if (code === 4 && message.startsWith('Invalid authorization level')) return "You don't have permission to do that."
  return MESSAGES[code] ?? message
}
