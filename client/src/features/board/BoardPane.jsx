import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@mui/material'
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, pointerWithin,
  rectIntersection, useSensor, useSensors,
} from '@dnd-kit/core'
import { ArrowRightLeft, Plus } from 'lucide-react'
import { moveTaskAPI } from '../../api/clientAPI.js'
import BoardColumn from '../../components/BoardColumn.jsx'
import { TaskPreview } from '../../components/TaskCard.jsx'
import ErrorToast from '../../components/ErrorToast.jsx'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { STATUS_LABELS, TERM_LABELS } from '../../utils/labels.js'
import { hasPermission } from '../../utils/permissions.js'
import TaskDialog from '../tasks/TaskDialog.jsx'
import RollOverDialog from './RollOverDialog.jsx'

const statuses = Object.keys(STATUS_LABELS)
const directions = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }

function columnCoordinates(event, { context, currentCoordinates }) {
  const direction = directions[event.code]
  if (direction == null || !context.collisionRect) return
  event.preventDefault()

  const status = context.over?.id ?? context.active?.data.current?.task.status
  const column = statuses[statuses.indexOf(status) + direction]
  const target = context.droppableRects.get(column)
  if (!target) return

  const current = context.collisionRect
  return {
    x: currentCoordinates.x + target.left + (target.width - current.width) / 2 - current.left,
    y: currentCoordinates.y,
  }
}

function columnCollision(args) {
  return args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args)
}

export default function BoardPane({ tasks = [], term, categories, intUserToken, onChanged }) {
  const [openTask, setOpenTask] = useState(null)
  const [creating, setCreating] = useState(false)
  const [rollingOver, setRollingOver] = useState(false)
  const [error, setError] = useState(null)
  const [draggedTask, setDraggedTask] = useState(null)
  const [pendingMove, setPendingMove] = useState(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: columnCoordinates }),
  )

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
    const destination = task.tabIDs[status]
    if (pendingMove || !destination || status === task.status || !hasPermission(task.permission, 'W')) return

    setPendingMove({ id: task.taskID, status })
    try {
      const [failed, code, message] = await moveTaskAPI({
        intUserToken,
        intTaskID: task.taskID,
        intDestTabID: destination,
      })
      if (failed) setError(errorMessage(code, message))
      if (!failed || code === 4) await onChanged()
    } catch {
      setError(SERVER_UNREACHABLE)
    } finally {
      setPendingMove(null)
    }
  }

  function handleDragEnd({ active, over }) {
    setDraggedTask(null)
    const task = active.data.current?.task
    if (task && over) handleMove(task, over.id)
  }

  const visibleTasks = pendingMove
    ? tasks.map((task) => task.taskID === pendingMove.id ? { ...task, status: pendingMove.status } : task)
    : tasks

  return (
    <section className="workspace-page board-page" aria-labelledby="board-title">
      <header className="page-header">
        <h1 id="board-title">{TERM_LABELS[term]}</h1>
        <div className="page-actions">
          <Button variant="outlined" startIcon={<ArrowRightLeft size={16} />} onClick={() => setRollingOver(true)}>
            Roll over
          </Button>
          <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => setCreating(true)}>
            New task
          </Button>
        </div>
      </header>
      <DndContext
        sensors={sensors}
        collisionDetection={columnCollision}
        onDragStart={({ active }) => setDraggedTask(active.data.current?.task ?? null)}
        onDragCancel={() => setDraggedTask(null)}
        onDragEnd={handleDragEnd}
      >
        <div className={draggedTask ? 'board-grid is-dragging' : 'board-grid'}>
          {statuses.map((status) => (
            <BoardColumn
              key={status}
              status={status}
              tasks={visibleTasks.filter((task) => task.status === status)}
              movePending={pendingMove != null}
              onTaskClick={setOpenTask}
              onTaskMove={handleMove}
            />
          ))}
        </div>
        {createPortal(
          <DragOverlay>{draggedTask && <TaskPreview task={draggedTask} />}</DragOverlay>,
          document.body,
        )}
      </DndContext>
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
        <RollOverDialog term={term} intUserToken={intUserToken} onClose={handleClose} onSaved={handleSaved} />
      )}
      <ErrorToast message={error} onClose={() => setError(null)} />
    </section>
  )
}
