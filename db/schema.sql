CREATE TABLE User (
    userID INT AUTO_INCREMENT PRIMARY KEY NOT NULL,
    username VARCHAR(30) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    passwordHash VARCHAR(255) NOT NULL,

    CHECK (CHAR_LENGTH(username)>=3)
);

CREATE TABLE Board (
    boardID INT AUTO_INCREMENT PRIMARY KEY NOT NULL,
    ownerID INT NOT NULL,
    term ENUM('daily', 'weekly', 'monthly', 'long_term') NOT NULL,

    FOREIGN KEY (ownerID)
        REFERENCES User(userID)
        ON DELETE CASCADE,

    UNIQUE (ownerID, term)
);

CREATE TABLE Tab (
    tabID INT AUTO_INCREMENT PRIMARY KEY NOT NULL,
    boardID INT NOT NULL,
    status ENUM('new', 'in_progress', 'done') NOT NULL,

    UNIQUE (boardID, status),

    FOREIGN KEY (boardID)
        REFERENCES Board(boardID)
        ON DELETE CASCADE
);

CREATE TABLE Category (
    catID INT AUTO_INCREMENT PRIMARY KEY NOT NULL,
    ownerID INT NOT NULL,
    name VARCHAR(30) NOT NULL,
    color CHAR(7) NOT NULL,

    FOREIGN KEY (ownerID)
        REFERENCES User(userID)
        ON DELETE CASCADE,

    UNIQUE (ownerID, name)
);

CREATE TABLE Task (
    taskID INT AUTO_INCREMENT PRIMARY KEY NOT NULL,
    tabID INT NOT NULL,
    catID INT NULL,
    name VARCHAR(100) NOT NULL,
    priority ENUM('low', 'medium', 'high') NOT NULL,
    description VARCHAR(1000) NULL,
    dueDate DATE NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (tabID)
        REFERENCES Tab(tabID)
        ON DELETE CASCADE,

    FOREIGN KEY (catID)
        REFERENCES Category(catID)
        ON DELETE SET NULL,

    CHECK (CHAR_LENGTH(name)>0)
);

CREATE TABLE TaskMove (
    moveID INT AUTO_INCREMENT PRIMARY KEY NOT NULL,
    taskID INT NOT NULL,
    fromTabID INT NULL,
    toTabID INT NULL,
    movedAt DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (taskID)
        REFERENCES Task(taskID)
        ON DELETE CASCADE,
    FOREIGN KEY (fromTabID)
        REFERENCES Tab(tabID)
        ON DELETE SET NULL,
    FOREIGN KEY (toTabID)
        REFERENCES Tab(tabID)
        ON DELETE SET NULL
);

-- going in another direction with the recording

-- CREATE TABLE ProgressSnapshot(
--     progressID INT AUTO_INCREMENT PRIMARY KEY NOT NULL,
--     ownerID INT NOT NULL,
--     dateStart DATE NOT NULL,
--     dateEnd DATE NOT NULL,
--     tasksCreated INT DEFAULT 0 NOT NULL,
--     tasksFinished INT DEFAULT 0 NOT NULL,
--     tasksOverdue INT DEFAULT 0 NOT NULL,

--     FOREIGN KEY (ownerID)
--         REFERENCES User(userID)
--         ON DELETE CASCADE,

--     CHECK (dateEnd>dateStart)
-- );

-- CREATE TABLE CategoryTabSnapshot (
--     snapshotID INT AUTO_INCREMENT PRIMARY KEY,
--     progressID INT NOT NULL,
--     catName VARCHAR(30) NULL,
--     boardTerm ENUM('daily', 'weekly', 'monthly', 'long_term') NOT NULL,
--     status ENUM('new', 'in_progress', 'done') NOT NULL,
--     tasksCreated INT NOT NULL DEFAULT 0,
--     tasksFinished INT NOT NULL DEFAULT 0,
--     tasksOverdue INT NOT NULL DEFAULT 0,

--     FOREIGN KEY (progressID)
--         REFERENCES ProgressSnapshot(progressID)
--         ON DELETE CASCADE
-- );

CREATE TABLE Collaborator (
    userID INT NOT NULL,
    catID INT NOT NULL,
    status ENUM('pending', 'accepted') NOT NULL,
    permissionLevel ENUM('R', 'W', 'A') NOT NULL DEFAULT 'R',

    PRIMARY KEY (userID, catID),

    FOREIGN KEY (userID)
        REFERENCES User(userID)
        ON DELETE CASCADE,

    FOREIGN KEY (catID)
        REFERENCES Category(catID)
        ON DELETE CASCADE
);

CREATE TABLE LoginSession (
    tokenHash BINARY(32) PRIMARY KEY,
    userID INT NOT NULL,
    expiresAt DATETIME NOT NULL,

    FOREIGN KEY (userID)
        REFERENCES User(userID)
        ON DELETE CASCADE
);

CREATE INDEX indexTaskPriority
ON Task(priority);

CREATE INDEX indexTaskDueDate
ON Task(dueDate);

CREATE INDEX indexTaskCreatedAt
ON Task(createdAt);

CREATE INDEX indexTaskMoveMovedAt
ON TaskMove(movedAt);

-- CREATE INDEX indexProgressDateStart
-- ON ProgressSnapshot(dateStart);

-- CREATE INDEX indexProgressDateEnd
-- ON ProgressSnapshot(dateEnd);

-- CREATE INDEX indexProgressTasksCreated
-- ON ProgressSnapshot(tasksCreated);

-- CREATE INDEX indexProgressTasksFinished
-- ON ProgressSnapshot(tasksFinished);

CREATE INDEX indexCollaboratorStatus
ON Collaborator(status);
