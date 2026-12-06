import { useState } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'
import { addCategoryAPI, editCategoryAPI } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'

export default function CategoryDialog({ category, intUserToken, onClose, onSaved }) {
  const [name, setName] = useState(category?.name ?? '')
  const [color, setColor] = useState(category?.color ?? '#6353e6')
  const [error, setError] = useState(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    try {
      const [failed, code, message] = category
        ? await editCategoryAPI({ intUserToken, intCategoryID: category.catID, strNewName: name, strColor: color })
        : await addCategoryAPI({ intUserToken, strCategoryName: name, strColor: color })
      if (failed) setError(errorMessage(code, message))
      else onSaved()
    } catch {
      setError(SERVER_UNREACHABLE)
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open onClose={pending ? undefined : onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{category ? 'Edit category' : 'New category'}</DialogTitle>
        <DialogContent className="dialog-fields">
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Name"
            required
            autoFocus
            fullWidth
            value={name}
            onChange={(event) => setName(event.target.value)}
            slotProps={{ htmlInput: { maxLength: 30 } }}
          />
          <label className="category-color-field">
            Color
            <input type="color" value={color} onChange={(event) => setColor(event.target.value)} />
          </label>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={pending}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={pending}>Save</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
