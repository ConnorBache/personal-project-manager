import { lazy, Suspense, useState } from 'react'
import { Alert, Drawer, IconButton, LinearProgress } from '@mui/material'
import { Menu as MenuIcon } from 'lucide-react'
import { logoutAPI } from './api/clientAPI.js'
import Navigation, { Brand } from './components/Navigation.jsx'
import LoginDialog from './features/auth/LoginDialog.jsx'
import useBoards from './features/board/useBoards.js'
import { SERVER_UNREACHABLE, errorMessage } from './utils/errorMessages.js'

const BoardPane = lazy(() => import('./features/board/BoardPane.jsx'))
const CategoriesPane = lazy(() => import('./features/categories/CategoriesPane.jsx'))
const ReportPane = lazy(() => import('./features/report/ReportPane.jsx'))

export default function App() {
  const [term, setTerm] = useState('daily')
  const [pane, setPane] = useState('board')
  const [token, setToken] = useState(null)
  const [navOpen, setNavOpen] = useState(false)
  const [logoutPending, setLogoutPending] = useState(false)
  const [logoutError, setLogoutError] = useState(null)
  const { boards, categories, user, error, loading, reload } = useBoards(token)
  const currentBoard = boards.find((board) => board.term === term)

  function openPane(nextPane) {
    setPane(nextPane)
    setNavOpen(false)
  }

  function selectBoard(nextTerm) {
    setTerm(nextTerm)
    openPane('board')
  }

  async function handleLogout() {
    setLogoutError(null)
    setLogoutPending(true)
    try {
      const [failed, code, message] = await logoutAPI({ intUserToken: token })
      if (failed) {
        setLogoutError(errorMessage(code, message))
        return
      }
      setToken(null)
      selectBoard('daily')
    } catch {
      setLogoutError(SERVER_UNREACHABLE)
    } finally {
      setLogoutPending(false)
    }
  }

  if (token == null) return <LoginDialog onLogin={setToken} />

  const navigation = {
    term, pane, user, logoutPending,
    onBoard: selectBoard,
    onPane: openPane,
    onLogout: handleLogout,
  }

  return (
    <div className="app-shell">
      <aside className="desktop-sidebar"><Navigation {...navigation} /></aside>
      <Drawer
        open={navOpen}
        onClose={() => setNavOpen(false)}
        slotProps={{ paper: { sx: { width: 'min(264px, 88vw)' } } }}
      >
        <Navigation {...navigation} />
      </Drawer>
      <main className="app-main">
        <div className="mobile-topbar">
          <Brand />
          <IconButton aria-label="Open navigation" onClick={() => setNavOpen(true)}>
            <MenuIcon size={22} />
          </IconButton>
        </div>
        {loading && <LinearProgress aria-label="Loading boards" className="workspace-progress" />}
        {(logoutError || error) && (
          <div className="workspace-alert"><Alert severity="error">{logoutError || error}</Alert></div>
        )}
        <Suspense fallback={<LinearProgress aria-label="Loading workspace" className="workspace-progress" />}>
          {pane === 'board' && (
            <BoardPane
              key={token}
              tasks={currentBoard?.tasks}
              term={term}
              categories={categories}
              intUserToken={token}
              onChanged={reload}
            />
          )}
          {pane === 'categories' && (
            <CategoriesPane categories={categories} user={user} intUserToken={token} onChanged={reload} />
          )}
          {pane === 'report' && <ReportPane intUserToken={token} />}
        </Suspense>
      </main>
    </div>
  )
}
