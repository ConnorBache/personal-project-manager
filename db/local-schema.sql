CREATE TABLE IF NOT EXISTS category (
    catID INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT COLLATE NOCASE NOT NULL UNIQUE CHECK (length(name) BETWEEN 1 AND 30),
    color TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS task (
    taskID INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
    description TEXT,
    dueDate TEXT,
    priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high')),
    catID INTEGER REFERENCES category(catID) ON DELETE SET NULL,
    board TEXT NOT NULL CHECK (board IN ('daily', 'weekly', 'monthly', 'long_term')),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'done')),
    createdBoard TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
) STRICT;

CREATE TABLE IF NOT EXISTS taskMove (
    moveID INTEGER PRIMARY KEY,
    taskID INTEGER NOT NULL REFERENCES task(taskID) ON DELETE CASCADE,
    fromBoard TEXT NOT NULL,
    fromStatus TEXT NOT NULL,
    toBoard TEXT NOT NULL,
    toStatus TEXT NOT NULL,
    movedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
) STRICT;

CREATE INDEX IF NOT EXISTS taskByBoard ON task(board, status);
CREATE INDEX IF NOT EXISTS moveByTask ON taskMove(taskID, movedAt, moveID);
CREATE INDEX IF NOT EXISTS moveByDate ON taskMove(movedAt);
