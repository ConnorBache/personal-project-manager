INSERT INTO Collaborator (userID, catID, status, permissionLevel)
VALUES (?, ?, 'accepted', ?)
ON DUPLICATE KEY UPDATE status = 'accepted', permissionLevel = ?;
