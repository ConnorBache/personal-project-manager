ALTER TABLE Collaborator
ADD COLUMN permissionLevel ENUM('R', 'W', 'A') NOT NULL DEFAULT 'R';

CREATE TABLE LoginSession (
    tokenHash BINARY(32) PRIMARY KEY,
    userID INT NOT NULL,
    expiresAt DATETIME NOT NULL,

    FOREIGN KEY (userID)
        REFERENCES User(userID)
        ON DELETE CASCADE
);
