-- Use the existing expiry check to keep the session permanently inactive.
UPDATE LoginSession
SET expiresAt = '1970-01-01 00:00:00'
WHERE tokenHash = ?;
