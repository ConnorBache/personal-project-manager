import { useCallback, useEffect, useRef, useState } from 'react'
import {
  getAuthorizationLevelAPI, getUserIDEmailAndUsernameByToken, viewBoardsAPI, viewCategoriesAPI,
} from '../../api/clientAPI.js'
import { SERVER_UNREACHABLE, errorMessage } from '../../utils/errorMessages.js'

const EMPTY = { boards: [], categories: [], user: null }

export default function useBoards(intUserToken) {
  const [state, setState] = useState({ token: intUserToken, data: EMPTY, error: null, loading: intUserToken != null })
  const latestRequest = useRef(0)

  // A logout or a new login drops the previous user's data right away.
  if (intUserToken !== state.token) {
    setState({ token: intUserToken, data: EMPTY, error: null, loading: intUserToken != null })
  }

  const reload = useCallback(async () => {
    if (intUserToken == null) return
    const request = ++latestRequest.current
    function update(changes) {
      if (request !== latestRequest.current) return
      setState(current => current.token === intUserToken ? { ...current, ...changes, loading: false } : current)
    }
    try {
      const results = await Promise.all([
        viewBoardsAPI({ intUserToken }),
        viewCategoriesAPI({ intUserToken }),
        getUserIDEmailAndUsernameByToken({ intUserToken }),
      ])
      const failure = results.find(([failed]) => failed)
      if (failure) {
        update({ error: errorMessage(failure[1], failure[2]) })
        return
      }

      const [allBoards, categoryRows, user] = results.map(([, result]) => result)

      // Your access level on each category: O for your own, otherwise ask the server.
      const levels = await Promise.all(categoryRows.map((category) => (
        category.ownerID === user.userId
          ? [0, 'O']
          : getAuthorizationLevelAPI({ intUserToken, intCategoryID: category.catID })
      )))
      const levelFailure = levels.find(([failed]) => failed)
      if (levelFailure) {
        update({ error: errorMessage(levelFailure[1], levelFailure[2]) })
        return
      }
      const categories = categoryRows.map((category, index) => ({ ...category, permission: levels[index][1] }))
      const categoryByID = new Map(categories.map((category) => [category.catID, category]))

      // /boards also returns other users' boards that hold tasks shared with this user.
      // Their tasks join your board with the same term.
      const data = {
        categories,
        user,
        boards: allBoards.filter((board) => board.ownerID === user.userId).map((board) => ({
          term: board.term,
          tasks: allBoards.filter((other) => other.term === board.term).flatMap((other) => {
            const shared = other.ownerID !== user.userId
            // Column status → tabID on the task's own board, which moveTaskAPI needs.
            const tabIDs = Object.fromEntries(other.tabs.map((tab) => [tab.status, tab.tabID]))
            return other.tabs.flatMap((tab) => tab.tasks.map((task) => ({
              ...task,
              status: tab.status,
              tabIDs,
              shared,
              color: categoryByID.get(task.catID)?.color,
              categoryName: categoryByID.get(task.catID)?.name,
              permission: shared ? categoryByID.get(task.catID)?.permission ?? 'N' : 'O',
            })))
          }),
        })),
      }
      update({ data, error: null })
    } catch {
      update({ error: SERVER_UNREACHABLE })
    }
  }, [intUserToken])

  useEffect(() => {
    reload()
  }, [reload])

  return { ...state.data, error: state.error, loading: state.loading, reload }
}
