SELECT c.catID, c.ownerID, c.name, c.color
FROM Category AS c
LEFT JOIN Collaborator AS g
    ON g.catID = c.catID AND g.userID = ? AND g.status = 'accepted'
WHERE c.ownerID = ? OR g.userID IS NOT NULL
ORDER BY c.name, c.catID;
