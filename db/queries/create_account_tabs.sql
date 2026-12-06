INSERT INTO Tab (boardID, status)
SELECT b.boardID, tabStatuses.status
FROM Board AS b
CROSS JOIN (
    SELECT 'new' AS status
    UNION ALL SELECT 'in_progress'
    UNION ALL SELECT 'done'
) AS tabStatuses
WHERE b.ownerID = ?;
