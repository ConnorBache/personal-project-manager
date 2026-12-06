function groupBoardRows(rows) {
    const boards = new Map()

    for (const row of rows) {
        const { boardID, ownerID, term, tabID, status, ...task } = row

        if (!boards.has(boardID)) {
            boards.set(boardID, { boardID, ownerID, term, tabs: [] })
        }

        const board = boards.get(boardID)
        let tab = board.tabs.find(item => item.tabID === tabID)
        if (!tab) {
            tab = { tabID, status, tasks: [] }
            board.tabs.push(tab)
        }

        if (task.taskID !== null) tab.tasks.push(task)
    }

    return Array.from(boards.values())
}

module.exports = { groupBoardRows }
