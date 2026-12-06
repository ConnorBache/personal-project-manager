import { useDroppable } from '@dnd-kit/core'
import { Check, Circle, CircleDot, Layers3 } from 'lucide-react'
import { STATUS_LABELS } from '../utils/labels.js'
import TaskCard from './TaskCard.jsx'

const columnIcons = { new: Circle, in_progress: CircleDot, done: Check }

export default function BoardColumn({ status, tasks, movePending, onTaskClick, onTaskMove }) {
  const { setNodeRef, isOver, active } = useDroppable({ id: status })
  const Icon = columnIcons[status]
  const label = STATUS_LABELS[status]
  const isDestination = isOver && active?.data.current?.task.status !== status

  return (
    <section
      ref={setNodeRef}
      className="board-column"
      data-status={status}
      data-drop-target={isDestination}
      aria-label={label}
    >
      <header className="column-heading">
        <span className="column-icon"><Icon size={16} strokeWidth={2.5} aria-hidden="true" /></span>
        <h2>{label}</h2>
        <span className="column-count" aria-label={tasks.length + ' tasks'}>{tasks.length}</span>
      </header>
      <div className="column-tasks">
        {tasks.map((task) => (
          <TaskCard
            key={task.taskID}
            task={task}
            movePending={movePending}
            onClick={() => onTaskClick(task)}
            onMove={(nextStatus) => onTaskMove(task, nextStatus)}
          />
        ))}
        {tasks.length === 0 && (
          <div className="column-empty" aria-hidden="true"><Layers3 size={24} strokeWidth={1.5} /></div>
        )}
      </div>
    </section>
  )
}
