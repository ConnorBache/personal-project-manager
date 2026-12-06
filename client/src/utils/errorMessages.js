const messages = {
  4: 'Local requests only',
  10: 'Local app unavailable',
}

export const SERVER_UNREACHABLE = 'Local app unavailable'

export function errorMessage(code, message) {
  return message || messages[code] || 'Request failed'
}
