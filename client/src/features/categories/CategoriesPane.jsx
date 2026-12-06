import { useState } from 'react'
import { Box, Button, List, ListItem, ListItemText, Stack, Typography } from '@mui/material'
import { deleteCategoryAPI } from '../../api/clientAPI.js'
import ErrorToast from '../../components/ErrorToast.jsx'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { ACCESS_LABELS } from '../../utils/labels.js'
import { hasPermission } from '../../utils/permissions.js'
import CategoryDialog from './CategoryDialog.jsx'
import ShareCategoryDialog from './ShareCategoryDialog.jsx'

export default function CategoriesPane({ categories, user, intUserToken, onChanged, onBack }) {
  const [openCategory, setOpenCategory] = useState(null)
  const [adding, setAdding] = useState(false)
  const [sharing, setSharing] = useState(null)
  const [error, setError] = useState(null)

  function handleClose() {
    setOpenCategory(null)
    setAdding(false)
  }

  function handleSaved() {
    handleClose()
    onChanged()
  }

  async function handleDelete(category) {
    if (!window.confirm(`Delete "${category.name}"? Its tasks will become Uncategorized.`)) return
    try {
      const [failed, code, message] = await deleteCategoryAPI({ intUserToken, intCategoryID: category.catID })
      if (failed) setError(errorMessage(code, message))
      else onChanged()
    } catch {
      setError(SERVER_UNREACHABLE)
    }
  }

  return (
    <Box sx={{ p: 2, width: '100%', maxWidth: 640, mx: 'auto', flexGrow: 1, minHeight: 0, overflowY: 'auto' }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Typography variant="h5" component="h1" sx={{ flexGrow: 1 }}>Categories</Typography>
        <Button variant="contained" onClick={() => setAdding(true)}>Add Category</Button>
        <Button variant="outlined" onClick={onBack}>Back to Board</Button>
      </Stack>
      {categories.length === 0 && <Typography sx={{ mt: 2 }}>No categories yet.</Typography>}
      <List>
        {categories.map((category) => (
          <ListItem key={category.catID} divider>
            <Box sx={{ width: 16, height: 16, borderRadius: '50%', bgcolor: category.color, mr: 2, flexShrink: 0 }} />
            <ListItemText
              primary={category.name}
              secondary={category.ownerID !== user?.userId && `Shared with you · ${ACCESS_LABELS[category.permission]}`}
              sx={{ overflowWrap: 'anywhere' }}
            />
            <Button disabled={!hasPermission(category.permission, 'A')} onClick={() => setSharing(category)}>
              Share
            </Button>
            <Button disabled={!hasPermission(category.permission, 'A')} onClick={() => setOpenCategory(category)}>
              Edit
            </Button>
            <Button
              color="error"
              disabled={category.permission !== 'O'}
              onClick={() => handleDelete(category)}
            >
              Delete
            </Button>
          </ListItem>
        ))}
      </List>
      {(openCategory || adding) && (
        <CategoryDialog
          category={openCategory}
          intUserToken={intUserToken}
          onClose={handleClose}
          onSaved={handleSaved}
        />
      )}
      {sharing && (
        <ShareCategoryDialog category={sharing} intUserToken={intUserToken} onClose={() => setSharing(null)} />
      )}
      <ErrorToast message={error} onClose={() => setError(null)} />
    </Box>
  )
}
