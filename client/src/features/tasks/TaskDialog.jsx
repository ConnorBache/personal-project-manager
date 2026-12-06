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

export default function TaskDialog({ task, term, categories, intUserToken, onClose, onSaved }) {
  const originalCategory = task?.catID ?? ''
  const [name, setName] = useState(task?.name ?? '')
  const [priority, setPriority] = useState(task?.priority ?? 'medium')
  const [description, setDescription] = useState(task?.description ?? '')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [categoryID, setCategoryID] = useState(originalCategory)
  const [deleting, setDeleting] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(null)
  const readOnly = task != null && !hasPermission(task.permission, 'W')
  const unavailableCategory = categoryID !== '' && !categories.some((category) => category.catID === categoryID)
  const title = readOnly ? 'Task' : task ? 'Edit task' : 'New task'

  async function handleSubmit(event) {
    event.preventDefault()
    if (readOnly || pending) return
    setPending(true)
    setError(null)
    try {
      const [failed, code, message] = task
        ? await editTaskAPI({
          intUserToken,
          intTaskID: task.taskID,
          strNewName: name,
          enumNewPrio: priority,
          strNewDesc: description || null,
          dateNewDueDate: dueDate || null,
          intNewCategoryID: categoryID === originalCategory ? undefined : categoryID || null,
        })
        : await createTaskAPI({
          intUserToken,
          strName: name,
          enumPrio: priority,
          strTaskDesc: description || null,
          dateDueDate: dueDate || null,
          intCategoryID: categoryID || null,
          enumTab: term,
        })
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
          <DialogTitle>
            {title}
            {readOnly && <span className="role-pill" style={{ marginInlineStart: 10 }}>Read-only</span>}
          </DialogTitle>
          <DialogContent className="dialog-fields">
            {error && <Alert severity="error">{error}</Alert>}
            <TextField
              label="Name"
              required
              autoFocus={!readOnly}
              disabled={readOnly}
              fullWidth
              value={name}
              onChange={(event) => setName(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            <div className="field-pair">
              <TextField
                label="Category"
                select
                disabled={readOnly}
                fullWidth
                value={categoryID}
                onChange={(event) => setCategoryID(event.target.value)}
                slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
              >
                <MenuItem value="">Uncategorized</MenuItem>
                {unavailableCategory && <MenuItem value={categoryID} disabled>Unavailable</MenuItem>}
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
              <TextField
                label="Due date"
                type="date"
                disabled={readOnly}
                fullWidth
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </div>
            <FormControl className="priority-options" disabled={readOnly}>
              <FormLabel id="task-priority">Priority</FormLabel>
              <RadioGroup row aria-labelledby="task-priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
                {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                  <FormControlLabel key={value} value={value} control={<Radio size="small" />} label={label} />
                ))}
              </RadioGroup>
            </FormControl>
            <TextField
              label="Description"
              disabled={readOnly}
              multiline
              minRows={3}
              fullWidth
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              slotProps={{ htmlInput: { maxLength: 1000 } }}
            />
          </DialogContent>
          <DialogActions>
            {task && !readOnly && (
              <Button color="error" disabled={pending} onClick={() => setDeleting(true)} sx={{ mr: 'auto' }}>
                Delete
              </Button>
            )}
            <Button onClick={onClose} disabled={pending}>{readOnly ? 'Close' : 'Cancel'}</Button>
            {!readOnly && <Button type="submit" variant="contained" disabled={pending}>Save</Button>}
          </DialogActions>
        </form>
      </Dialog>
      {deleting && (
        <DeleteTaskDialog task={task} intUserToken={intUserToken} onClose={() => setDeleting(false)} onDeleted={onSaved} />
      )}
    </>
  )
}
