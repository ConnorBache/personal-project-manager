INSERT INTO LoginSession (tokenHash, userID, expiresAt)
VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 1 HOUR);
