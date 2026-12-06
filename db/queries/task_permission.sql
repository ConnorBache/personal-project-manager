SELECT CASE
    WHEN b.ownerID = ? OR c.ownerID = ? THEN 'O'
    ELSE COALESCE(g.permissionLevel, 'N')
END AS permission
FROM Task AS t
JOIN Tab AS tb ON tb.tabID = t.tabID
JOIN Board AS b ON b.boardID = tb.boardID
LEFT JOIN Category AS c ON c.catID = t.catID
LEFT JOIN Collaborator AS g
    ON g.catID = t.catID AND g.userID = ? AND g.status = 'accepted'
WHERE t.taskID = ?;
