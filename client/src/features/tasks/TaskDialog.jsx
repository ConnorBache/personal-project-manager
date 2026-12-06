import { useState } from 'react'
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, FormLabel,
  MenuItem, Radio, RadioGroup, TextField,
} from '@mui/material'
import { createTask, editTask } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { PRIORITY_LABELS } from '../../utils/labels.js'
import DeleteTaskDialog from './DeleteTaskDialog.jsx'

export default function TaskDialog({ task, term, categories, onClose, onSaved }) {
  const [name, setName] = useState(task?.name ?? '')
  const [priority, setPriority] = useState(task?.priority ?? 'medium')
  const [description, setDescription] = useState(task?.description ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [categoryID, setCategoryID] = useState(task?.catID ?? '')
  const [deleting, setDeleting] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)
  const unavailableCategory = categoryID !== '' && !categories.some((category) => category.catID === categoryID)

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    try {
      const fields = { name, priority, description: description || null, dueDate: dueDate || null, catID: categoryID || null }
      const [failed, code, message] = task
        ? await editTask(task.taskID, fields)
        : await createTask({ ...fields, board: term })
      if (failed) setError(errorMessage(code, message))
      else onSaved()
    } catch {
      setError(SERVER_UNREACHABLE)
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <Dialog open onClose={pending ? undefined : onClose} fullWidth maxWidth="sm">
        <form onSubmit={handleSubmit}>
          <DialogTitle>{task ? 'Edit task' : 'New task'}</DialogTitle>
          <DialogContent className="dialog-fields">
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Name"
              required
              autoFocus
              fullWidth
              value={name}
              onChange={(event) => setName(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            <div className="field-pair">
              <TextField
                label="Category"
                select
                fullWidth
                value={categoryID}
                onChange={(event) => setCategoryID(event.target.value)}
                slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
              >
                <MenuItem value="">Uncategorized</MenuItem>
                {unavailableCategory && <MenuItem value={categoryID} disabled>Unavailable</MenuItem>}
                {categories.map((category) => (
                  <MenuItem key={category.catID} value={category.catID}>
                    {category.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Due date"
                type="date"
                fullWidth
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </div>
            <FormControl className="priority-options">
              <FormLabel id="task-priority">Priority</FormLabel>
              <RadioGroup row aria-labelledby="task-priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                  <FormControlLabel key={value} value={value} control={<Radio size="small" />} label={label} />
                ))}
              </RadioGroup>
            </FormControl>
            <TextField
              label="Description"
              multiline
              minRows={3}
              fullWidth
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
            />
          </DialogContent>
          <DialogActions>
            {task && (
              <Button color="error" disabled={pending} onClick={() => setDeleting(true)} sx={{ mr: 'auto' }}>
                Delete
              </Button>
            )}
            <Button onClick={onClose} disabled={pending}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={pending}>Save</Button>
          </DialogActions>
        </form>
      </Dialog>
      {deleting && (
        <DeleteTaskDialog task={task} onClose={() => setDeleting(false)} onDeleted={onSaved} />
      )}
    </>
  )
}
