import { useState } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'
import { orange } from '@mui/material/colors'
import { addCategoryAPI, editCategoryAPI } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'

// Adds a category when `category` is null, otherwise edits `category`.
export default function CategoryDialog({ category, intUserToken, onClose, onSaved }) {
  const [name, setName] = useState(category?.name ?? '')
  const [color, setColor] = useState(category?.color ?? orange[800])
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const [failed, code, message] = category
        ? await editCategoryAPI({ intUserToken, intCategoryID: category.catID, strNewName: name, strColor: color })
        : await addCategoryAPI({ intUserToken, strCategoryName: name, strColor: color })
      if (failed) setError(errorMessage(code, message))
      else onSaved()
    } catch {
      setError(SERVER_UNREACHABLE)
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{category ? 'Edit Category' : 'Add Category'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Name"
            required
            fullWidth
            margin="dense"
            value={name}
            onChange={(event) => setName(event.target.value)}
            slotProps={{ htmlInput: { maxLength: 30 } }}
          />
          <TextField
            label="Color"
            type="color"
            fullWidth
            margin="dense"
            value={color}
            onChange={(event) => setColor(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">Save</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
