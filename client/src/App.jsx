import { useState } from 'react'
import { Alert, AppBar, Box, Button, Menu, MenuItem, Tab, Tabs, Toolbar, Typography } from '@mui/material'
import { logoutAPI } from './api/clientAPI.js'
import LoginDialog from './features/auth/LoginDialog.jsx'
import BoardPane from './features/board/BoardPane.jsx'
import useBoards from './features/board/useBoards.js'
import CategoriesPane from './features/categories/CategoriesPane.jsx'
import ReportPane from './features/report/ReportPane.jsx'
import { SERVER_UNREACHABLE, errorMessage } from './utils/errorMessages.js'
import { TERM_LABELS } from './utils/labels.js'

export default function App() {
  const [term, setTerm] = useState('daily')
  const [pane, setPane] = useState('board')
  const [token, setToken] = useState(null)
  const [accountMenu, setAccountMenu] = useState(null)
  const [logoutPending, setLogoutPending] = useState(false)
  const [logoutError, setLogoutError] = useState(null)
  const { boards, categories, user, error, reload } = useBoards(token)
  const currentBoard = boards.find((board) => board.term === term)

  async function handleLogout() {
    setAccountMenu(null)
    setLogoutError(null)
    setLogoutPending(true)
    try {
      const [failed, code, message] = await logoutAPI({ intUserToken: token })
      if (failed) {
        setLogoutError(errorMessage(code, message))
        return
      }
      setPane('board')
      setToken(null)
    } catch {
      setLogoutError(SERVER_UNREACHABLE)
    } finally {
      setLogoutPending(false)
    }
  }

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" enableColorOnDark>
        <Toolbar>
          <Typography variant="h6" sx={{ mr: 4 }}>PPM: Personal Project Manager</Typography>
          <Tabs
            value={pane === 'board' ? term : false}
            onChange={(event, newTerm) => {
              setTerm(newTerm)
              setPane('board')
            }}
            textColor="inherit"
            sx={{ flexGrow: 1, '& .MuiTabs-indicator': { backgroundColor: 'black' } }}
          >
            {Object.entries(TERM_LABELS).map(([value, label]) => (
              <Tab key={value} value={value} label={label} />
            ))}
          </Tabs>
          <Button color="inherit" disabled={logoutPending} onClick={(event) => setAccountMenu(event.currentTarget)}>Account</Button>
          <Menu anchorEl={accountMenu} open={accountMenu != null} onClose={() => setAccountMenu(null)}>
            <MenuItem disabled>{user?.username} · {user?.email}</MenuItem>
            <MenuItem onClick={handleLogout}>Log out</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      {(logoutError || error) && <Alert severity="error">{logoutError || error}</Alert>}
      {pane === 'board' && (
        <BoardPane
          key={token}
          tasks={currentBoard?.tasks}
          term={term}
          categories={categories}
          intUserToken={token}
          onChanged={reload}
          onOpenPane={setPane}
        />
      )}
      {pane === 'categories' && (
        <CategoriesPane
          categories={categories}
          user={user}
          intUserToken={token}
          onChanged={reload}
          onBack={() => setPane('board')}
        />
      )}
      {pane === 'report' && <ReportPane intUserToken={token} onBack={() => setPane('board')} />}
      {token == null && <LoginDialog onLogin={setToken} />}
    </Box>
  )
}
