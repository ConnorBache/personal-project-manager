import { useState } from 'react'
import { deleteTaskAPI } from '../../api/clientAPI.js'
import DeleteConfirmation from '../../components/DeleteConfirmation.jsx'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'

export default function DeleteTaskDialog({ task, intUserToken, onClose, onDeleted }) {
  const [error, setError] = useState(null)
  const [pending, setPending] = useState(false)

  async function handleDelete() {
    setPending(true)
    setError(null)
    try {
      const [failed, code, message] = await deleteTaskAPI({ intUserToken, intTaskID: task.taskID })
      if (failed) setError(errorMessage(code, message))
      else onDeleted()
    } catch {
      setError(SERVER_UNREACHABLE)
    } finally {
      setPending(false)
    }
  }

  return (
    <DeleteConfirmation
      title="Delete task?"
      name={task.name}
      error={error}
      pending={pending}
      onClose={onClose}
      onConfirm={handleDelete}
    />
  )
}
