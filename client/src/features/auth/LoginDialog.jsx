import { useState } from 'react'
import { Alert, Button, CircularProgress, TextField } from '@mui/material'
import { ArrowDownRight, ArrowRight, Check, Circle, Layers3 } from 'lucide-react'
import { createAccountAPI, loginAPI } from '../../api/clientAPI.js'
import { Brand } from '../../components/Navigation.jsx'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'

function BoardIllustration() {
  return (
    <div className="auth-art" aria-hidden="true">
      <div className="auth-orbit orbit-one" />
      <div className="auth-orbit orbit-two" />
      <div className="art-board">
        <div className="art-toolbar">
          <div className="art-brand"><Layers3 size={22} /></div>
          <div className="art-indicator" />
        </div>
        <div className="art-columns">
          <div className="art-column">
            <div className="art-column-head"><Circle size={13} /><span /></div>
            <div className="art-card"><i /><span /><span /></div>
            <div className="art-card art-card-faint"><i /><span /><span /></div>
          </div>
          <div className="art-column">
            <div className="art-column-head"><span className="art-progress" /><span /></div>
            <div className="art-card art-drag-card"><i /><span /><span /></div>
            <div className="art-drop" />
          </div>
          <div className="art-column">
            <div className="art-column-head"><Check size={14} /><span /></div>
            <div className="art-card"><i /><span /><span /></div>
          </div>
        </div>
        <span className="art-pointer"><ArrowDownRight size={19} strokeWidth={3} /></span>
      </div>
    </div>
  )
}

export default function LoginDialog({ onLogin }) {
  const [signingUp, setSigningUp] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    try {
      const [failed, result, message] = signingUp
        ? await createAccountAPI({ strUsername: username, strEmail: email, strPassword: password })
        : await loginAPI({ strUsername: username, strPassword: password })
      if (failed) setError(errorMessage(result, message))
      else onLogin(result)
    } catch {
      setError(SERVER_UNREACHABLE)
    } finally {
      setPending(false)
    }
  }

  const action = signingUp ? 'Create account' : 'Sign in'

  return (
    <main className="auth-shell">
      <section className="auth-main" aria-labelledby="auth-title">
        <Brand />
        <h1 id="auth-title">{action}</h1>
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Username"
            autoComplete="username"
            autoFocus
            required
            fullWidth
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
          {signingUp && (
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              required
              fullWidth
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          )}
          <TextField
            label="Password"
            type="password"
            autoComplete={signingUp ? 'new-password' : 'current-password'}
            required
            fullWidth
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={pending}
            endIcon={pending ? <CircularProgress size={16} color="inherit" /> : <ArrowRight size={18} />}
          >
            {action}
          </Button>
        </form>
        <Button
          className="auth-switch"
          disabled={pending}
          onClick={() => {
            setSigningUp(!signingUp)
            setError(null)
          }}
        >
          {signingUp ? 'Sign in' : 'Create account'}
        </Button>
      </section>
      <BoardIllustration />
    </main>
  )
}
