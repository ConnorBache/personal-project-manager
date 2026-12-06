import { useRef, useState } from 'react'
import {
  Alert, Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl,
  FormControlLabel, FormLabel, Radio, RadioGroup, TextField,
} from '@mui/material'
import {
  getTopTenUsernamesByUsernameStart, getUserIDByUsername, updateAuthorizationLevelAPI,
} from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { ACCESS_LABELS } from '../../utils/labels.js'

export default function ShareCategoryDialog({ category, intUserToken, onClose }) {
  const [username, setUsername] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [level, setLevel] = useState('R')
  const [result, setResult] = useState(null)
  const [pending, setPending] = useState(false)
  const searchRequest = useRef(0)

  async function handleUsernameChange(event, value) {
    setUsername(value)
    const request = ++searchRequest.current
    if (!value) {
      setSuggestions([])
      return
    }
    try {
      const [failed, usernames] = await getTopTenUsernamesByUsernameStart({ intUserToken, strUsernameStart: value })
      if (request === searchRequest.current) setSuggestions(failed ? [] : usernames)
    } catch {
      if (request === searchRequest.current) setSuggestions([])
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setResult(null)
    try {
      const [lookupFailed, userIDOrCode, lookupMessage] = await getUserIDByUsername({ intUserToken, strUsername: username })
      if (lookupFailed) {
        setResult({ severity: 'error', text: errorMessage(userIDOrCode, lookupMessage) })
        return
      }
      const [failed, code, message] = await updateAuthorizationLevelAPI({
        intUserToken,
        intCategoryID: category.catID,
        intCollaboratorID: userIDOrCode,
        enumAuthorizationLevel: level,
      })
      setResult(failed
        ? { severity: 'error', text: errorMessage(code, message) }
        : { severity: 'success', text: 'Access updated' })
    } catch {
      setResult({ severity: 'error', text: SERVER_UNREACHABLE })
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open onClose={pending ? undefined : onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ overflowWrap: 'anywhere' }}>Share {category.name}</DialogTitle>
        <DialogContent className="dialog-fields">
          {result && <Alert severity={result.severity}>{result.text}</Alert>}
          <Autocomplete
            freeSolo
            options={suggestions}
            filterOptions={(options) => options}
            inputValue={username}
            onInputChange={handleUsernameChange}
            renderInput={(params) => <TextField {...params} label="Username" required autoFocus />}
          />
          <FormControl>
            <FormLabel id="share-access">Access</FormLabel>
            <RadioGroup aria-labelledby="share-access" value={level} onChange={(event) => setLevel(event.target.value)}>
              {Object.entries(ACCESS_LABELS).map(([value, label]) => (
                <FormControlLabel
                  key={value}
                  value={value}
                  control={<Radio size="small" />}
                  label={label}
                  disabled={value === 'A' && category.permission !== 'O'}
                />
              ))}
            </RadioGroup>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={pending}>Close</Button>
          <Button type="submit" variant="contained" disabled={pending}>Share</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
