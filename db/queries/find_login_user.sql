SELECT u.userID, u.passwordHash
FROM User AS u
JOIN (SELECT NULLIF(?, '') AS username, NULLIF(?, '') AS email) AS args
    ON (args.username IS NOT NULL OR args.email IS NOT NULL)
   AND u.username = COALESCE(args.username, u.username)
   AND u.email = COALESCE(args.email, u.email);
