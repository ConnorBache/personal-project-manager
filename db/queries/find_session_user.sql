SELECT u.userID AS userId, u.email, u.username
FROM LoginSession AS s
JOIN User AS u ON u.userID = s.userID
WHERE s.tokenHash = ?
  AND s.expiresAt > UTC_TIMESTAMP();
