SELECT CASE
    WHEN c.ownerID = ? THEN 'O'
    ELSE COALESCE(g.permissionLevel, 'N')
END AS permission
FROM Category AS c
LEFT JOIN Collaborator AS g
    ON g.catID = c.catID AND g.userID = ? AND g.status = 'accepted'
WHERE c.catID = ?;
