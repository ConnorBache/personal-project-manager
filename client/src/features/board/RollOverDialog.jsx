import { useState } from 'react'
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, MenuItem, TextField,
} from '@mui/material'
import { rollOverAPI } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { TERM_LABELS } from '../../utils/labels.js'

const TERMS = Object.keys(TERM_LABELS)

export default function RollOverDialog({ term, intUserToken, onClose, onSaved }) {
  const [from, setFrom] = useState(term)
  const [to, setTo] = useState(TERMS[TERMS.indexOf(term) + 1] ?? '')
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const [failed, code, message] = await rollOverAPI({ intUserToken, enumOldBoard: from, enumNewBoard: to })
      // The server undoes the whole rollover when any part of it fails.
      if (failed) setError(`${errorMessage(code, message)} No tasks were moved.`)
      else onSaved()
    } catch {
      setError(SERVER_UNREACHABLE)
    }
  }

  const termOptions = Object.entries(TERM_LABELS).map(([value, label]) => (
    <MenuItem key={value} value={value}>{label}</MenuItem>
  ))

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Roll Over Unfinished Tasks</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Moves every task in New and In Progress to the same column on another board.
          </DialogContentText>
          {error && <Alert severity="error" sx={{ mt: 1 }}>{error}</Alert>}
          <TextField
            label="From"
            select
            required
            fullWidth
            margin="dense"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          >
            {termOptions}
          </TextField>
          <TextField
            label="To"
            select
            required
            fullWidth
            margin="dense"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          >
            {termOptions}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">Roll Over</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
