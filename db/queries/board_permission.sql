SELECT CASE
    WHEN b.ownerID = args.userID THEN 'O'
    WHEN EXISTS (
        SELECT 1
        FROM Tab AS tb
        JOIN Task AS t ON t.tabID = tb.tabID
        JOIN Category AS c ON c.catID = t.catID
        LEFT JOIN Collaborator AS g
            ON g.catID = c.catID AND g.userID = args.userID AND g.status = 'accepted'
        WHERE tb.boardID = b.boardID
          AND (c.ownerID = args.userID OR g.userID IS NOT NULL)
    ) THEN 'R'
    ELSE 'N'
END AS permission
FROM Board AS b
JOIN (SELECT ? AS userID, ? AS boardID) AS args ON args.boardID = b.boardID;
