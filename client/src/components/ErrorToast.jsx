import { Alert, Snackbar } from '@mui/material'

export default function ErrorToast({ message, onClose }) {
  return (
    <Snackbar open={message != null} autoHideDuration={6000} onClose={onClose}>
      <Alert severity="error" variant="filled" onClose={onClose}>{message}</Alert>
    </Snackbar>
  )
}
