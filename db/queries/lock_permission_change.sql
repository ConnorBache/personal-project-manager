SELECT c.catID
FROM Category AS c
JOIN (SELECT ? AS authorizerID, ? AS collaboratorID, ? AS permissionLevel, ? AS catID) AS args
    ON args.catID = c.catID
JOIN User AS collaborator ON collaborator.userID = args.collaboratorID
LEFT JOIN Collaborator AS actorGrant
    ON actorGrant.catID = c.catID AND actorGrant.userID = args.authorizerID
    AND actorGrant.status = 'accepted'
LEFT JOIN Collaborator AS targetGrant
    ON targetGrant.catID = c.catID AND targetGrant.userID = args.collaboratorID
    AND targetGrant.status = 'accepted'
WHERE args.collaboratorID <> c.ownerID
  AND args.permissionLevel IN ('N', 'R', 'W', 'A')
  AND (
      args.authorizerID = c.ownerID
      OR (
          actorGrant.permissionLevel = 'A'
          AND args.permissionLevel IN ('N', 'R', 'W')
          AND COALESCE(targetGrant.permissionLevel, 'N') <> 'A'
      )
  )
FOR UPDATE;
