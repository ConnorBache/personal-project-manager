const messages = {
  1: 'Required field missing',
  2: 'Required field missing',
  3: 'Conflicting values',
  6: 'Invalid field format',
  7: 'Sign-in required',
  8: 'Session expired',
  9: 'Item unavailable',
  10: 'Server unavailable',
}

export const SERVER_UNREACHABLE = 'Server unavailable'

export function errorMessage(code, message) {
  if (code === 4) return message === 'Invalid credentials.' ? 'Invalid credentials' : 'Access denied'
  return messages[code] ?? (message?.replace(/\.$/, '') || 'Request failed')
}
