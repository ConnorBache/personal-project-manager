import { useState } from 'react'
import {
  Alert, Box, Button, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel,
  TextField, Typography,
} from '@mui/material'
import { generateProgressReportAPI } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { TERM_LABELS } from '../../utils/labels.js'

const COLUMNS = {
  catName: 'Category',
  boardTerm: 'Board',
  tasksCreated: 'Created',
  tasksFinished: 'Finished',
  percentFinished: '% Finished',
  tasksOverdue: 'Overdue',
}
const TERMS = Object.keys(TERM_LABELS)

// YYYY-MM-DD in local time.
function today() {
  return new Date().toLocaleDateString('en-CA')
}

// Boards sort Daily → Long-term, and an empty % (nothing created) sorts lowest.
function sortValue(row, column) {
  if (column === 'boardTerm') return TERMS.indexOf(row.boardTerm)
  return row[column] ?? -1
}

export default function ReportPane({ intUserToken, onBack }) {
  const [startDate, setStartDate] = useState(() => today().slice(0, 8) + '01')
  const [endDate, setEndDate] = useState(today)
  const [rows, setRows] = useState(null)
  const [orderBy, setOrderBy] = useState(null)
  const [order, setOrder] = useState('asc')
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    try {
      const [failed, result, message] = await generateProgressReportAPI({
        intUserToken,
        dateStartDate: startDate,
        dateEndDate: endDate,
      })
      if (failed) {
        setError(errorMessage(result, message))
        return
      }
      setRows(result)
      setError(null)
    } catch {
      setError(SERVER_UNREACHABLE)
    }
  }

  function handleSort(column) {
    setOrder(orderBy === column && order === 'asc' ? 'desc' : 'asc')
    setOrderBy(column)
  }

  const sortedRows = rows && orderBy
    ? [...rows].sort((a, b) => {
      const [x, y] = [sortValue(a, orderBy), sortValue(b, orderBy)]
      const result = x < y ? -1 : x > y ? 1 : 0
      return order === 'asc' ? result : -result
    })
    : rows

  return (
    <Box sx={{ p: 2, flexGrow: 1, minHeight: 0, overflowY: 'auto' }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" component="h1" sx={{ flexGrow: 1 }}>Progress Report</Typography>
        <Button variant="outlined" onClick={onBack}>Back to Board</Button>
      </Stack>
      <Stack component="form" onSubmit={handleSubmit} direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField
          label="Start date"
          type="date"
          required
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          label="End date"
          type="date"
          required
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <Button type="submit" variant="contained">Generate</Button>
      </Stack>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {rows && (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                {Object.entries(COLUMNS).map(([column, label]) => (
                  <TableCell key={column} sortDirection={orderBy === column ? order : false}>
                    <TableSortLabel
                      active={orderBy === column}
                      direction={orderBy === column ? order : 'asc'}
                      onClick={() => handleSort(column)}
                    >
                      {label}
                    </TableSortLabel>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedRows.map((row) => (
                <TableRow key={`${row.catID}-${row.boardTerm}`}>
                  <TableCell>{row.catName}</TableCell>
                  <TableCell>{TERM_LABELS[row.boardTerm]}</TableCell>
                  <TableCell>{row.tasksCreated}</TableCell>
                  <TableCell>{row.tasksFinished}</TableCell>
                  <TableCell>{row.percentFinished == null ? '—' : `${row.percentFinished}%`}</TableCell>
                  <TableCell>{row.tasksOverdue}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6}>No tasks in this period.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  )
}
