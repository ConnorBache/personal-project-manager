WITH report_params AS (
    SELECT CAST(? AS UNSIGNED) AS ownerID,
           DATE(?) AS startDate,
           DATE_ADD(DATE(?), INTERVAL 1 DAY) AS endExclusive
),
owned_tasks AS (
    SELECT t.taskID, t.tabID, t.catID, t.createdAt, t.dueDate
    FROM Task AS t
    JOIN Tab AS tb ON tb.tabID = t.tabID
    JOIN Board AS b ON b.boardID = tb.boardID
    CROSS JOIN report_params AS p
    WHERE b.ownerID = p.ownerID
      AND p.startDate < p.endExclusive
      AND t.createdAt < p.endExclusive
),
task_history AS (
    SELECT t.*,
           COALESCE((
               SELECT m.fromTabID
               FROM TaskMove AS m
               WHERE m.taskID = t.taskID
               ORDER BY m.movedAt, m.moveID
               LIMIT 1
           ), t.tabID) AS creationTabID,
           (
               SELECT m.toTabID
               FROM TaskMove AS m
               WHERE m.taskID = t.taskID
                 AND m.movedAt < p.endExclusive
               ORDER BY m.movedAt DESC, m.moveID DESC
               LIMIT 1
           ) AS lastTabID
    FROM owned_tasks AS t
    CROSS JOIN report_params AS p
),
completions AS (
    SELECT DISTINCT t.taskID, t.catID, destination.boardID
    FROM owned_tasks AS t
    JOIN TaskMove AS m ON m.taskID = t.taskID
    JOIN Tab AS destination ON destination.tabID = m.toTabID
    LEFT JOIN Tab AS source ON source.tabID = m.fromTabID
    CROSS JOIN report_params AS p
    WHERE destination.status = 'done'
      AND COALESCE(source.status, 'new') <> 'done'
      AND m.movedAt >= p.startDate
      AND m.movedAt < p.endExclusive
),
activity AS (
    SELECT initialTab.boardID, t.catID,
           1 AS tasksCreated, 0 AS tasksFinished, 0 AS tasksOverdue,
           CASE WHEN endTab.status = 'done' THEN 1 ELSE 0 END AS createdAndDone
    FROM task_history AS t
    JOIN Tab AS initialTab ON initialTab.tabID = t.creationTabID
    JOIN Tab AS endTab ON endTab.tabID = COALESCE(t.lastTabID, t.creationTabID)
    CROSS JOIN report_params AS p
    WHERE t.createdAt >= p.startDate

    UNION ALL

    SELECT boardID, catID, 0, 1, 0, 0
    FROM completions

    UNION ALL

    SELECT endTab.boardID, t.catID, 0, 0, 1, 0
    FROM task_history AS t
    JOIN Tab AS endTab ON endTab.tabID = COALESCE(t.lastTabID, t.creationTabID)
    CROSS JOIN report_params AS p
    WHERE t.dueDate < p.endExclusive
      AND endTab.status <> 'done'
)
SELECT a.catID,
       COALESCE(c.name, 'Uncategorized') AS catName,
       b.term AS boardTerm,
       SUM(a.tasksCreated) AS tasksCreated,
       SUM(a.tasksFinished) AS tasksFinished,
       ROUND(100.0 * SUM(a.createdAndDone) / NULLIF(SUM(a.tasksCreated), 0), 2)
           AS percentFinished,
       SUM(a.tasksOverdue) AS tasksOverdue
FROM activity AS a
JOIN Board AS b ON b.boardID = a.boardID
LEFT JOIN Category AS c ON c.catID = a.catID
CROSS JOIN report_params AS p
WHERE b.ownerID = p.ownerID
GROUP BY a.catID, c.name, b.term
ORDER BY catName, boardTerm;