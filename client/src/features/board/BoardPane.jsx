import { useState } from 'react'
import { Box, Button, Stack } from '@mui/material'
import { moveTaskAPI } from '../../api/clientAPI.js'
import BoardColumn from '../../components/BoardColumn.jsx'
import ErrorToast from '../../components/ErrorToast.jsx'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { STATUS_LABELS } from '../../utils/labels.js'
import TaskDialog from '../tasks/TaskDialog.jsx'
import RollOverDialog from './RollOverDialog.jsx'

export default function BoardPane({ tasks = [], term, categories, intUserToken, onChanged, onOpenPane }) {
  const [openTask, setOpenTask] = useState(null)
  const [creating, setCreating] = useState(false)
  const [rollingOver, setRollingOver] = useState(false)
  const [error, setError] = useState(null)

  function handleClose() {
    setOpenTask(null)
    setCreating(false)
    setRollingOver(false)
  }

  function handleSaved() {
    handleClose()
    onChanged()
  }

  async function handleMove(task, status) {
    try {
      const [failed, code, message] = await moveTaskAPI({
        intUserToken,
        intTaskID: task.taskID,
        intDestTabID: task.tabIDs[status],
      })
      if (failed) setError(errorMessage(code, message))
      else onChanged()
    } catch {
      setError(SERVER_UNREACHABLE)
    }
  }

  return (
    <Box
      sx={{
        flexGrow: 1,
        minHeight: 0,
        p: 2,
        gap: 2,
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '200px 1fr 1fr 1fr' },
        gridAutoRows: { md: 'minmax(0, 1fr)' },
        overflowY: { xs: 'auto', md: 'hidden' },
      }}
    >
      <Stack spacing={2}>
        <Button variant="outlined" onClick={() => setCreating(true)}>Add Task</Button>
        <Button variant="outlined" onClick={() => onOpenPane('categories')}>Categories…</Button>
        <Button variant="outlined" onClick={() => setRollingOver(true)}>Roll Over…</Button>
        <Button variant="outlined" onClick={() => onOpenPane('report')}>Progress Report…</Button>
      </Stack>
      {Object.entries(STATUS_LABELS).map(([status, label]) => (
        <BoardColumn
          key={status}
          label={label}
          tasks={tasks.filter((task) => task.status === status)}
          onTaskClick={setOpenTask}
          onTaskMove={handleMove}
        />
      ))}
      {(openTask || creating) && (
        <TaskDialog
          task={openTask}
          term={term}
          categories={categories}
          intUserToken={intUserToken}
          onClose={handleClose}
          onSaved={handleSaved}
        />
      )}
      {rollingOver && (
        <RollOverDialog
          term={term}
          intUserToken={intUserToken}
          onClose={handleClose}
          onSaved={handleSaved}
        />
      )}
      <ErrorToast message={error} onClose={() => setError(null)} />
    </Box>
  )
}
