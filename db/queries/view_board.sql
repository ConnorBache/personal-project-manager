SELECT b.boardID, b.ownerID, b.term, tb.tabID, tb.status,
       t.taskID, t.catID, t.name, t.priority, t.description, t.dueDate, t.createdAt
FROM Board AS b
JOIN Tab AS tb ON tb.boardID = b.boardID
LEFT JOIN Task AS t ON t.tabID = tb.tabID
LEFT JOIN Category AS c ON c.catID = t.catID
LEFT JOIN Collaborator AS g
    ON g.catID = t.catID AND g.userID = ? AND g.status = 'accepted'
WHERE b.ownerID = ? OR c.ownerID = ? OR g.userID IS NOT NULL
ORDER BY b.boardID, tb.status, t.taskID;
