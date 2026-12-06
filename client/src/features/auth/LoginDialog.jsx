import { useState } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'
import { createAccountAPI, loginAPI } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'

export default function LoginDialog({ onLogin }) {
  const [signingUp, setSigningUp] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const [failed, result, message] = signingUp
        ? await createAccountAPI({ strUsername: username, strEmail: email, strPassword: password })
        : await loginAPI({ strUsername: username, strPassword: password })
      if (failed) setError(errorMessage(result, message))
      else onLogin(result)
    } catch {
      setError(SERVER_UNREACHABLE)
    }
  }

  function switchMode() {
    setSigningUp(!signingUp)
    setError(null)
  }

  return (
    <Dialog open fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{signingUp ? 'Sign Up' : 'Log In'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Username"
            required
            fullWidth
            margin="dense"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          {signingUp && (
            <TextField
              label="Email"
              type="email"
              required
              fullWidth
              margin="dense"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          )}
          <TextField
            label="Password"
            type="password"
            required
            fullWidth
            margin="dense"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={switchMode}>{signingUp ? 'Log in instead' : 'Create an account'}</Button>
          <Button type="submit" variant="contained">{signingUp ? 'Sign Up' : 'Log In'}</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
