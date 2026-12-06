UPDATE Category AS c
LEFT JOIN Collaborator AS g
    ON g.catID = c.catID AND g.userID = ? AND g.status = 'accepted'
SET c.color = COALESCE(?, c.color),
    c.name = COALESCE(?, c.name)
WHERE c.catID = ?
  AND (c.ownerID = ? OR g.permissionLevel = 'A');
