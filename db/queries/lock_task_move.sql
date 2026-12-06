SELECT t.taskID, t.tabID AS oldTabID,
       COALESCE(destinationTab.tabID, t.tabID) AS newTabID,
       COALESCE(destinationCategory.catID, t.catID) AS newCategoryID
FROM Task AS t
JOIN (SELECT ? AS userID, ? AS taskID, ? AS destinationTabID, ? AS destinationCategoryID) AS args
    ON args.taskID = t.taskID
JOIN Tab AS tb ON tb.tabID = t.tabID
JOIN Board AS b ON b.boardID = tb.boardID
LEFT JOIN Category AS c ON c.catID = t.catID
LEFT JOIN Collaborator AS g
    ON g.catID = t.catID AND g.userID = args.userID AND g.status = 'accepted'
LEFT JOIN Tab AS destinationTab ON destinationTab.tabID = args.destinationTabID
LEFT JOIN Board AS destinationBoard
    ON destinationBoard.boardID = destinationTab.boardID AND destinationBoard.ownerID = b.ownerID
LEFT JOIN Category AS destinationCategory ON destinationCategory.catID = args.destinationCategoryID
LEFT JOIN Collaborator AS destinationGrant
    ON destinationGrant.catID = destinationCategory.catID
    AND destinationGrant.userID = args.userID AND destinationGrant.status = 'accepted'
WHERE (b.ownerID = args.userID OR c.ownerID = args.userID OR g.permissionLevel IN ('W', 'A'))
  AND (args.destinationTabID IS NULL OR destinationBoard.boardID IS NOT NULL)
  AND (args.destinationCategoryID IS NULL OR destinationCategory.ownerID = args.userID
       OR destinationGrant.permissionLevel IN ('W', 'A'))
FOR UPDATE;
