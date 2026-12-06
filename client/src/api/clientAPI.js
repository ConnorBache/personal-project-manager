async function request(method, path, body) {
  const response = await fetch('/api' + path, {
    method,
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  })
  return response.json()
}

export function loadWorkspace() {
  return request('GET', '/workspace')
}

export function createTask(fields) {
  return request('POST', '/tasks', fields)
}

export function editTask(id, fields) {
  return request('PUT', '/tasks/' + id, fields)
}

export function moveTask(id, status) {
  return request('PUT', '/tasks/' + id + '/status', { status })
}

export function deleteTask(id) {
  return request('DELETE', '/tasks/' + id)
}

export function addCategory(fields) {
  return request('POST', '/categories', fields)
}

export function editCategory(id, fields) {
  return request('PUT', '/categories/' + id, fields)
}

export function deleteCategory(id) {
  return request('DELETE', '/categories/' + id)
}

export function rollOver(from, to) {
  return request('POST', '/boards/rollover', { from, to })
}

export function generateProgressReport(start, end) {
  const dates = new URLSearchParams({ start, end })
  return request('GET', '/reports/progress?' + dates)
}
