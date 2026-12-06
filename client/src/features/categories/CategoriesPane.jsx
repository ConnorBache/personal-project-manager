import { useState } from 'react'
import { Button, IconButton, Tooltip } from '@mui/material'
import { Folder, Pencil, Plus, Share2, Trash2 } from 'lucide-react'
import { deleteCategoryAPI } from '../../api/clientAPI.js'
import DeleteConfirmation from '../../components/DeleteConfirmation.jsx'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'
import { ACCESS_LABELS } from '../../utils/labels.js'
import { hasPermission } from '../../utils/permissions.js'
import CategoryDialog from './CategoryDialog.jsx'
import ShareCategoryDialog from './ShareCategoryDialog.jsx'

export default function CategoriesPane({ categories, user, intUserToken, onChanged }) {
  const [editing, setEditing] = useState(null)
  const [adding, setAdding] = useState(false)
  const [sharing, setSharing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deletePending, setDeletePending] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  function closeEditor() {
    setEditing(null)
    setAdding(false)
  }

  function handleSaved() {
    closeEditor()
    onChanged()
  }

  async function handleDelete() {
    setDeletePending(true)
    setDeleteError(null)
    try {
      const [failed, code, message] = await deleteCategoryAPI({ intUserToken, intCategoryID: deleting.catID })
      if (failed) setDeleteError(errorMessage(code, message))
      else {
        setDeleting(null)
        onChanged()
      }
    } catch {
      setDeleteError(SERVER_UNREACHABLE)
    } finally {
      setDeletePending(false)
    }
  }

  return (
    <section className="workspace-page" aria-labelledby="categories-title">
      <header className="page-header">
        <h1 id="categories-title">Categories</h1>
        <Button variant="contained" startIcon={<Plus size={18} />} onClick={() => setAdding(true)}>New category</Button>
      </header>
      <div className="surface">
        {categories.length === 0 ? (
          <div className="category-empty" aria-label="No categories"><Folder size={32} strokeWidth={1.4} /></div>
        ) : (
          <ul className="category-list">
            {categories.map((category) => (
              <li key={category.catID} className="category-row">
                <div className="category-identity">
                  <span className="category-swatch" style={{ '--category-color': category.color }} aria-hidden="true" />
                  <span className="category-name">{category.name}</span>
                  {category.ownerID !== user?.userId && (
                    <span className="role-pill">{ACCESS_LABELS[category.permission]}</span>
                  )}
                </div>
                <div className="category-actions">
                  <Tooltip title="Share"><span>
                    <IconButton aria-label="Share" disabled={!hasPermission(category.permission, 'A')} onClick={() => setSharing(category)}>
                      <Share2 size={17} />
                    </IconButton>
                  </span></Tooltip>
                  <Tooltip title="Edit"><span>
                    <IconButton aria-label="Edit" disabled={!hasPermission(category.permission, 'A')} onClick={() => setEditing(category)}>
                      <Pencil size={17} />
                    </IconButton>
                  </span></Tooltip>
                  <Tooltip title="Delete"><span>
                    <IconButton
                      aria-label="Delete"
                      disabled={category.permission !== 'O'}
                      onClick={() => {
                        setDeleteError(null)
                        setDeleting(category)
                      }}
                    >
                      <Trash2 size={17} />
                    </IconButton>
                  </span></Tooltip>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {(editing || adding) && (
        <CategoryDialog category={editing} intUserToken={intUserToken} onClose={closeEditor} onSaved={handleSaved} />
      )}
      {sharing && <ShareCategoryDialog category={sharing} intUserToken={intUserToken} onClose={() => setSharing(null)} />}
      {deleting && (
        <DeleteConfirmation
          title="Delete category?"
          name={deleting.name}
          error={deleteError}
          pending={deletePending}
          onClose={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </section>
  )
}
