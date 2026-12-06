import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import '@fontsource-variable/manrope'
import App from './App.jsx'
import './styles.css'

const theme = createTheme({
  palette: {
    primary: { main: '#5746df', dark: '#4534c9', light: '#eeeaff' },
    background: { default: '#f6f7fb', paper: '#ffffff' },
    text: { primary: '#20233b', secondary: '#5c647d' },
    divider: '#e4e7f1',
    error: { main: '#b52648' },
  },
  typography: {
    fontFamily: '"Manrope Variable", "Segoe UI", sans-serif',
    button: { textTransform: 'none', fontWeight: 750 },
    h5: { fontWeight: 800 },
    h6: { fontWeight: 800 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 40, borderRadius: 9, paddingInline: 15 },
        outlined: { borderColor: '#d9ddea', color: '#363b55', backgroundColor: '#fff' },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 20, margin: 16 },
      },
    },
    MuiDialogTitle: {
      styleOverrides: { root: { fontWeight: 800, padding: '24px 24px 14px' } },
    },
    MuiDialogContent: {
      styleOverrides: { root: { padding: '6px 24px 18px' } },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: { borderTop: '1px solid #e4e7f1', padding: '14px 24px 18px' },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { backgroundColor: '#fff' } },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { borderRadius: 12, border: '1px solid #e4e7f1', minWidth: 156 },
        list: { padding: 5 },
      },
    },
    MuiMenuItem: {
      styleOverrides: { root: { borderRadius: 7, fontSize: '0.875rem', minHeight: 36 } },
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
)
