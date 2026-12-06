import { useState } from 'react'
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
  const [result, setResult] = useState(null) // { severity, text }

  async function handleUsernameChange(event, value) {
    setUsername(value)
    if (!value) {
      setSuggestions([])
      return
    }
    try {
      const [failed, usernames] = await getTopTenUsernamesByUsernameStart({ intUserToken, strUsernameStart: value })
      setSuggestions(failed ? [] : usernames)
    } catch {
      setSuggestions([])
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const [lookupFailed, userIDOrCode, lookupMessage] = await getUserIDByUsername({
        intUserToken,
        strUsername: username,
      })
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
        : { severity: 'success', text: `Access updated for ${username}.` })
    } catch {
      setResult({ severity: 'error', text: SERVER_UNREACHABLE })
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ overflowWrap: 'anywhere' }}>Share “{category.name}”</DialogTitle>
        <DialogContent>
          {result && <Alert severity={result.severity}>{result.text}</Alert>}
          <Autocomplete
            freeSolo
            options={suggestions}
            filterOptions={(options) => options}
            inputValue={username}
            onInputChange={handleUsernameChange}
            renderInput={(params) => <TextField {...params} label="Username" required margin="dense" />}
          />
          <FormControl margin="dense" fullWidth>
            <FormLabel id="share-access">Access</FormLabel>
            <RadioGroup
              row
              aria-labelledby="share-access"
              value={level}
              onChange={(event) => setLevel(event.target.value)}
            >
              {Object.entries(ACCESS_LABELS).map(([value, label]) => (
                <FormControlLabel
                  key={value}
                  value={value}
                  control={<Radio />}
                  label={label}
                  // Only the owner can make someone an admin.
                  disabled={value === 'A' && category.permission !== 'O'}
                />
              ))}
            </RadioGroup>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Close</Button>
          <Button type="submit" variant="contained">Share</Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
