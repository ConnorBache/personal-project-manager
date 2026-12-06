import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'

export default function DeleteConfirmation({ title, name, error, pending, onClose, onConfirm }) {
  return (
    <Dialog open onClose={pending ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <div className="confirm-target">{name}</div>
        {error && <Alert className="form-status" severity="error">{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={pending}>Cancel</Button>
        <Button color="error" variant="contained" onClick={onConfirm} disabled={pending}>Delete</Button>
      </DialogActions>
    </Dialog>
  )
}
