INSERT INTO Task (tabID, catID, name, priority, description, dueDate)
SELECT tb.tabID, args.catID, ?, ?, ?, ?
FROM Board AS b
JOIN Tab AS tb ON tb.boardID = b.boardID AND tb.status = 'new'
JOIN (SELECT ? AS userID, ? AS boardTerm, ? AS catID) AS args
    ON args.userID = b.ownerID AND args.boardTerm = b.term
LEFT JOIN Category AS c ON c.catID = args.catID
LEFT JOIN Collaborator AS g
    ON g.catID = c.catID AND g.userID = args.userID AND g.status = 'accepted'
WHERE args.catID IS NULL OR c.ownerID = args.userID OR g.permissionLevel IN ('W', 'A');
