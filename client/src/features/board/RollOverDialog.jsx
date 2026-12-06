import { useState } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material'
import { ArrowRightLeft } from 'lucide-react'
import { rollOverAPI } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { TERM_LABELS } from '../../utils/labels.js'

const terms = Object.keys(TERM_LABELS)

export default function RollOverDialog({ term, intUserToken, onClose, onSaved }) {
  const [from, setFrom] = useState(term)
  const [to, setTo] = useState(terms[terms.indexOf(term) + 1] ?? '')
  const [error, setError] = useState(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending || !to || from === to) return
    setPending(true)
    setError(null)
    try {
      const [failed, code, message] = await rollOverAPI({
        intUserToken, enumOldBoard: from, enumNewBoard: to,
      })
      if (failed) setError(errorMessage(code, message))
      else onSaved()
    } catch {
      setError(SERVER_UNREACHABLE)
    } finally {
      setPending(false)
    }
  }

  const termOptions = Object.entries(TERM_LABELS).map(([value, label]) => (
    <MenuItem key={value} value={value}>{label}</MenuItem>
  ))

  return (
    <Dialog open onClose={pending ? undefined : onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Roll over</DialogTitle>
        <DialogContent className="dialog-fields">
          {error && <Alert severity="error">{error}</Alert>}
          <div className="field-pair">
            <TextField label="From" select required fullWidth value={from} onChange={(event) => setFrom(event.target.value)}>
              {termOptions}
            </TextField>
            <TextField label="To" select required fullWidth value={to} onChange={(event) => setTo(event.target.value)}>
              {termOptions}
            </TextField>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={pending}>Cancel</Button>
          <Button type="submit" variant="contained" startIcon={<ArrowRightLeft size={16} />} disabled={pending || !to || from === to}>
            Roll over
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
