SELECT t.taskID, t.tabID AS oldTabID, destination.tabID AS newTabID,
       t.catID AS newCategoryID
FROM Board AS sourceBoard
JOIN (SELECT ? AS userID, ? AS oldTerm, ? AS newTerm) AS args
    ON sourceBoard.ownerID = args.userID AND sourceBoard.term = args.oldTerm
JOIN Board AS destinationBoard
    ON destinationBoard.ownerID = args.userID AND destinationBoard.term = args.newTerm
JOIN Tab AS origin
    ON origin.boardID = sourceBoard.boardID AND origin.status IN ('new', 'in_progress')
JOIN Tab AS destination
    ON destination.boardID = destinationBoard.boardID AND destination.status = origin.status
LEFT JOIN Task AS t ON t.tabID = origin.tabID
ORDER BY t.taskID
FOR UPDATE;
