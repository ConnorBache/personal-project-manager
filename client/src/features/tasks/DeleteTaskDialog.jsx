import { useState } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import { deleteTaskAPI } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'

export default function DeleteTaskDialog({ task, intUserToken, onClose, onDeleted }) {
  const [error, setError] = useState(null)

  async function handleDelete() {
    try {
      const [failed, code, message] = await deleteTaskAPI({ intUserToken, intTaskID: task.taskID })
      if (failed) setError(errorMessage(code, message))
      else onDeleted()
    } catch {
      setError(SERVER_UNREACHABLE)
    }
  }

  return (
    <Dialog open onClose={onClose}>
      <DialogTitle>Delete task?</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error">{error}</Alert>}
        <DialogContentText sx={{ overflowWrap: 'anywhere' }}>
          “{task.name}” and its move history will be permanently deleted.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button color="error" variant="contained" onClick={handleDelete}>Delete</Button>
      </DialogActions>
    </Dialog>
  )
}
