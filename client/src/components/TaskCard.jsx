import { useState } from 'react'
import { Menu, MenuItem } from '@mui/material'
import { useDraggable } from '@dnd-kit/core'
import { ArrowUpRight, CalendarDays, Ellipsis, GripVertical, UsersRound } from 'lucide-react'
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/labels.js'
import { hasPermission } from '../utils/permissions.js'

function formatDueDate(dueDate) {
  const [year, month, day] = dueDate.split('-')
  return new Date(year, month - 1, day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function TaskDetails({ task }) {
  return (
    <>
      <span className="task-title">{task.name}</span>
      {task.categoryName && (
        <span className="task-category" style={{ '--category-color': task.color }}>
          <span className="category-dot" aria-hidden="true" />
          {task.categoryName}
        </span>
      )}
      <span className="task-meta">
        <span className="priority-pill" data-priority={task.priority}>
          <span aria-hidden="true" />{PRIORITY_LABELS[task.priority]}
        </span>
        {task.dueDate && (
          <span className="due-date">
            <CalendarDays size={14} aria-hidden="true" />
            <time dateTime={task.dueDate}>{formatDueDate(task.dueDate)}</time>
          </span>
        )}
        {task.shared && <UsersRound className="shared-icon" size={15} role="img" aria-label="Shared" />}
      </span>
    </>
  )
}

export function TaskPreview({ task }) {
  return <div className="task-card task-preview" aria-hidden="true"><TaskDetails task={task} /></div>
}

export default function TaskCard({ task, movePending, onClick, onMove }) {
  const [moveMenu, setMoveMenu] = useState(null)
  const canMove = hasPermission(task.permission, 'W')
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({
    id: task.taskID,
    data: { task },
    disabled: !canMove || movePending,
  })

  function handlePointerDown(event) {
    if (event.pointerType === 'mouse') listeners?.onPointerDown?.(event)
  }

  return (
    <article ref={setNodeRef} className="task-card" data-dragging={isDragging} data-task-id={task.taskID}>
      <button
        className="task-open"
        type="button"
        aria-label={task.name}
        onClick={onClick}
        onPointerDown={handlePointerDown}
      >
        <TaskDetails task={task} />
      </button>
      {canMove && (
        <div className="task-actions">
          <button
            ref={setActivatorNodeRef}
            type="button"
            className="icon-control drag-handle"
            {...attributes}
            {...listeners}
            aria-label={'Drag ' + task.name}
            disabled={movePending}
          >
            <GripVertical size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-control"
            aria-label="Move to…"
            aria-haspopup="menu"
            aria-expanded={moveMenu != null}
            disabled={movePending}
            onClick={(event) => setMoveMenu(event.currentTarget)}
          >
            <Ellipsis size={18} aria-hidden="true" />
          </button>
        </div>
      )}
      <Menu anchorEl={moveMenu} open={moveMenu != null} onClose={() => setMoveMenu(null)}>
        {Object.entries(STATUS_LABELS)
          .filter(([status]) => status !== task.status)
          .map(([status, label]) => (
            <MenuItem
              key={status}
              onClick={() => {
                setMoveMenu(null)
                onMove(status)
              }}
            >
              <ArrowUpRight size={15} aria-hidden="true" />&ensp;{label}
            </MenuItem>
          ))}
      </Menu>
    </article>
  )
}
