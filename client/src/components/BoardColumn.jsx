import { Divider, Paper, Stack, Typography } from '@mui/material'
import TaskCard from './TaskCard.jsx'

export default function BoardColumn({ label, tasks, onTaskClick, onTaskMove }) {
  return (
    <Paper
      component="section"
      elevation={1}
      sx={{ p: 2, display: 'flex', flexDirection: 'column', minHeight: 0 }}
    >
      <Typography variant="h6" component="h2">{label}</Typography>
      <Divider sx={{ my: 1 }} />
      <Stack spacing={1} sx={{ overflowY: 'auto' }}>
        {tasks.map((task) => (
          <TaskCard
            key={task.taskID}
            task={task}
            onClick={() => onTaskClick(task)}
            onMove={(status) => onTaskMove(task, status)}
          />
        ))}
      </Stack>
    </Paper>
  )
}
