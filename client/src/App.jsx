import { lazy, Suspense, useState } from 'react'
import { Alert, Drawer, IconButton, LinearProgress } from '@mui/material'
import { Menu as MenuIcon } from 'lucide-react'
import Navigation, { Brand } from './components/Navigation.jsx'
import useBoards from './features/board/useBoards.js'

const BoardPane = lazy(() => import('./features/board/BoardPane.jsx'))
const CategoriesPane = lazy(() => import('./features/categories/CategoriesPane.jsx'))
const ReportPane = lazy(() => import('./features/report/ReportPane.jsx'))

export default function App() {
  const [term, setTerm] = useState('daily')
  const [pane, setPane] = useState('board')
  const [navOpen, setNavOpen] = useState(false)
  const { boards, categories, error, loading, reload } = useBoards()
  const currentBoard = boards.find((board) => board.term === term)

  function openPane(nextPane) {
    setPane(nextPane)
    setNavOpen(false)
  }

  function selectBoard(nextTerm) {
    setTerm(nextTerm)
    openPane('board')
  }

  const navigation = { term, pane, onBoard: selectBoard, onPane: openPane }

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
        {error && <div className="workspace-alert"><Alert severity="error">{error}</Alert></div>}
        <Suspense fallback={<LinearProgress aria-label="Loading workspace" className="workspace-progress" />}>
          {pane === 'board' && (
            <BoardPane tasks={currentBoard?.tasks} term={term} categories={categories} onChanged={reload} />
          )}
          {pane === 'categories' && <CategoriesPane categories={categories} onChanged={reload} />}
          {pane === 'report' && <ReportPane />}
        </Suspense>
      </main>
    </div>
  )
}
