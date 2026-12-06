UPDATE Task AS t
JOIN (SELECT ? AS userID, ? AS taskID, ? AS catID, ? AS setCategory) AS args
    ON args.taskID = t.taskID
JOIN Tab AS tb ON tb.tabID = t.tabID
JOIN Board AS b ON b.boardID = tb.boardID
LEFT JOIN Category AS c ON c.catID = t.catID
LEFT JOIN Collaborator AS g
    ON g.catID = t.catID AND g.userID = args.userID AND g.status = 'accepted'
LEFT JOIN Category AS newCategory ON newCategory.catID = args.catID
LEFT JOIN Collaborator AS newGrant
    ON newGrant.catID = newCategory.catID
    AND newGrant.userID = args.userID AND newGrant.status = 'accepted'
SET t.name = COALESCE(?, t.name),
    t.priority = COALESCE(?, t.priority),
    t.description = IF(?, ?, t.description),
    t.dueDate = IF(?, ?, t.dueDate),
    t.catID = IF(args.setCategory, args.catID, t.catID)
WHERE (b.ownerID = args.userID OR c.ownerID = args.userID OR g.permissionLevel IN ('W', 'A'))
  AND (args.catID IS NULL OR newCategory.ownerID = args.userID
       OR newGrant.permissionLevel IN ('W', 'A'));
