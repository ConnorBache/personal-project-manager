import { useState } from 'react'
import { Button, Card, CardActionArea, CardActions, CardContent, Chip, Menu, MenuItem, Typography } from '@mui/material'
import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/labels.js'
import { hasPermission } from '../utils/permissions.js'

// new Date('2026-12-05') is read as UTC and shows Dec 4 in US time zones.
function formatDueDate(dueDate) {
  const [year, month, day] = dueDate.split('-')
  return new Date(year, month - 1, day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function TaskCard({ task, onClick, onMove }) {
  const [moveMenu, setMoveMenu] = useState(null)

  return (
    <Card
      variant="outlined"
      sx={{ flexShrink: 0, ...(task.color && { borderLeft: `4px solid ${task.color}` }) }}
    >
      <CardActionArea onClick={onClick}>
        <CardContent>
          <Typography sx={{ overflowWrap: 'anywhere' }}>{task.name}</Typography>
          <Chip size="small" label={PRIORITY_LABELS[task.priority]} />
          {task.dueDate && <Typography variant="body2">Due {formatDueDate(task.dueDate)}</Typography>}
        </CardContent>
      </CardActionArea>
      {/* Outside CardActionArea, which is itself a button. */}
      <CardActions>
        <Button
          size="small"
          disabled={!hasPermission(task.permission, 'W')}
          onClick={(event) => setMoveMenu(event.currentTarget)}
        >
          Move to…
        </Button>
        {task.shared && <Typography variant="caption" color="text.secondary">Shared</Typography>}
      </CardActions>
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
              {label}
            </MenuItem>
          ))}
      </Menu>
    </Card>
  )
}
