import { useState } from 'react'
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, FormLabel,
  MenuItem, Radio, RadioGroup, TextField,
} from '@mui/material'
import { createTaskAPI, editTaskAPI } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { PRIORITY_LABELS } from '../../utils/labels.js'
import { hasPermission } from '../../utils/permissions.js'
import DeleteTaskDialog from './DeleteTaskDialog.jsx'

// Creates a task on the `term` board when `task` is null, otherwise edits `task`.
export default function TaskDialog({ task, term, categories, intUserToken, onClose, onSaved }) {
  const [name, setName] = useState(task?.name ?? '')
  const [priority, setPriority] = useState(task?.priority ?? 'medium')
  const [description, setDescription] = useState(task?.description ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [categoryID, setCategoryID] = useState(task?.catID ?? '')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(null)
  const readOnly = task != null && !hasPermission(task.permission, 'W')

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      // Empty fields are sent as null, which also clears them when editing.
      const [failed, code, message] = task
        ? await editTaskAPI({
          intUserToken,
          intTaskID: task.taskID,
          strNewName: name,
          enumNewPrio: priority,
          strNewDesc: description || null,
          dateNewDueDate: dueDate || null,
          intNewCategoryID: categoryID || null,
        })
        : await createTaskAPI({
          intUserToken,
          strName: name,
          enumPrio: priority,
          strTaskDesc: description || null,
          dateDueDate: dueDate || null,
          intCategoryID: categoryID || null,
          // Despite its name, enumTab is the board term. The server puts the task in that board's New column.
          enumTab: term,
        })
      if (failed) setError(errorMessage(code, message))
      else onSaved()
    } catch {
      setError(SERVER_UNREACHABLE)
    }
  }

  return (
    <>
      <Dialog open onClose={onClose} fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>{readOnly ? 'Task (view only)' : task ? 'Edit Task' : 'Add Task'}</DialogTitle>
          <DialogContent>
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Name"
              required
              disabled={readOnly}
              fullWidth
              margin="dense"
              value={name}
              onChange={(event) => setName(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            <FormControl margin="dense" fullWidth disabled={readOnly}>
              <FormLabel id="task-priority">Priority</FormLabel>
              <RadioGroup
                row
                aria-labelledby="task-priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
              >
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                  <FormControlLabel key={value} value={value} control={<Radio />} label={label} />
                ))}
              </RadioGroup>
            </FormControl>
            <TextField
              label="Description"
              disabled={readOnly}
              multiline
              minRows={4}
              fullWidth
              margin="dense"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
            />
            <TextField
              label="Due date"
              type="date"
              disabled={readOnly}
              fullWidth
              margin="dense"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Category"
              select
              disabled={readOnly}
              fullWidth
              margin="dense"
              value={categoryID}
              onChange={(event) => setCategoryID(event.target.value)}
              slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
            >
              <MenuItem value="">Uncategorized</MenuItem>
              {categories.map((category) => (
                <MenuItem
                  key={category.catID}
                  value={category.catID}
                  disabled={!hasPermission(category.permission, 'W')}
                >
                  {category.name}
                </MenuItem>
              ))}
            </TextField>
          </DialogContent>
          <DialogActions>
            {task && (
              <Button color="error" disabled={readOnly} onClick={() => setDeleting(true)} sx={{ mr: 'auto' }}>
                Delete
              </Button>
            )}
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={readOnly}>Save</Button>
          </DialogActions>
        </form>
      </Dialog>
      {deleting && (
        <DeleteTaskDialog
          task={task}
          intUserToken={intUserToken}
          onClose={() => setDeleting(false)}
          onDeleted={onSaved}
        />
      )}
    </>
  )
}
