import { useState } from 'react'
import {
  Alert, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, TextField,
} from '@mui/material'
import { ChartNoAxesCombined } from 'lucide-react'
import { generateProgressReportAPI } from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { TERM_LABELS } from '../../utils/labels.js'

const columns = {
  catName: 'Category',
  boardTerm: 'Board',
  tasksCreated: 'Created',
  tasksFinished: 'Finished',
  percentFinished: '% Finished',
  tasksOverdue: 'Overdue',
}
const terms = Object.keys(TERM_LABELS)

function today() {
  return new Date().toLocaleDateString('en-CA')
}

function sortValue(row, column) {
  if (column === 'boardTerm') return terms.indexOf(row.boardTerm)
  return row[column] ?? -1
}

export default function ReportPane({ intUserToken }) {
  const [startDate, setStartDate] = useState(() => today().slice(0, 8) + '01')
  const [endDate, setEndDate] = useState(today)
  const [rows, setRows] = useState(null)
  const [orderBy, setOrderBy] = useState(null)
  const [order, setOrder] = useState('asc')
  const [error, setError] = useState(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    try {
      const [failed, result, message] = await generateProgressReportAPI({
        intUserToken, dateStartDate: startDate, dateEndDate: endDate,
      })
      if (failed) setError(errorMessage(result, message))
      else setRows(result)
    } catch {
      setError(SERVER_UNREACHABLE)
    } finally {
      setPending(false)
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
    <section className="workspace-page" aria-labelledby="report-title">
      <header className="page-header"><h1 id="report-title">Progress report</h1></header>
      <div className="surface report-filter-surface">
        <form className="report-filters" onSubmit={handleSubmit}>
          <TextField
            label="Start date"
            type="date"
            required
            size="small"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            label="End date"
            type="date"
            required
            size="small"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Button variant="contained" type="submit" disabled={pending} startIcon={<ChartNoAxesCombined size={16} />}>
            Generate
          </Button>
        </form>
      </div>
      {error && <Alert sx={{ mb: 2 }} severity="error">{error}</Alert>}
      {sortedRows && (
        <TableContainer className="surface">
          <Table size="small" className="report-table" aria-label="Progress report">
            <TableHead>
              <TableRow>
                {Object.entries(columns).map(([column, label]) => (
                  <TableCell
                    key={column}
                    align={column === 'catName' || column === 'boardTerm' ? 'left' : 'right'}
                    sortDirection={orderBy === column ? order : false}
                  >
                    <TableSortLabel active={orderBy === column} direction={orderBy === column ? order : 'asc'} onClick={() => handleSort(column)}>
                      {label}
                    </TableSortLabel>
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedRows.map((row) => (
                <TableRow key={row.catID + '-' + row.boardTerm}>
                  <TableCell>{row.catName}</TableCell>
                  <TableCell>{TERM_LABELS[row.boardTerm]}</TableCell>
                  <TableCell className="report-value" align="right">{row.tasksCreated}</TableCell>
                  <TableCell className="report-value" align="right">{row.tasksFinished}</TableCell>
                  <TableCell className="report-value" align="right">{row.percentFinished == null ? '—' : row.percentFinished + '%'}</TableCell>
                  <TableCell className="report-value" align="right">{row.tasksOverdue}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={6} className="report-empty">No results</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </section>
  )
}
