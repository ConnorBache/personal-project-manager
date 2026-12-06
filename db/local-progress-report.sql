WITH history AS (
    SELECT task.*,
           COALESCE(lastMove.toBoard, task.createdBoard) AS endBoard,
           COALESCE(lastMove.toStatus, 'new') AS endStatus
    FROM task
    LEFT JOIN taskMove AS lastMove ON lastMove.moveID = (
        SELECT moveID
        FROM taskMove
        WHERE taskID = task.taskID AND movedAt < $end
        ORDER BY movedAt DESC, moveID DESC
        LIMIT 1
    )
    WHERE task.createdAt < $end
),
completions AS (
    SELECT DISTINCT task.taskID, task.catID, move.toBoard
    FROM taskMove AS move
    JOIN task ON task.taskID = move.taskID
    WHERE move.movedAt >= $start AND move.movedAt < $end
      AND move.toStatus = 'done' AND move.fromStatus <> 'done'
),
activity AS (
    SELECT createdBoard AS boardTerm, catID, 1 AS tasksCreated, 0 AS tasksFinished, 0 AS tasksOverdue,
           CASE WHEN endStatus = 'done' THEN 1 ELSE 0 END AS createdAndDone
    FROM history WHERE createdAt >= $start
    UNION ALL
    SELECT toBoard, catID, 0, 1, 0, 0 FROM completions
    UNION ALL
    SELECT endBoard, catID, 0, 0, 1, 0
    FROM history WHERE dueDate <= $endDate AND endStatus <> 'done'
)
SELECT activity.catID,
       COALESCE(category.name, 'Uncategorized') AS catName,
       boardTerm,
       SUM(tasksCreated) AS tasksCreated,
       SUM(tasksFinished) AS tasksFinished,
       ROUND(100.0 * SUM(createdAndDone) / NULLIF(SUM(tasksCreated), 0), 2) AS percentFinished,
       SUM(tasksOverdue) AS tasksOverdue
FROM activity
LEFT JOIN category ON category.catID = activity.catID
GROUP BY activity.catID, boardTerm
ORDER BY catName COLLATE NOCASE, boardTerm;
