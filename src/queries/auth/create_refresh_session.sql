INSERT INTO "RefreshSession" ("userId", "tokenHash", "expiresAt")
VALUES (:userId, :tokenHash, :expiresAt)
RETURNING id
