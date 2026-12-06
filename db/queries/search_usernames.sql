SELECT username
FROM User
WHERE LEFT(username, CHAR_LENGTH(?)) = ?
ORDER BY username
LIMIT 10;
