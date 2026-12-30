SELECT id, "userId", "tokenHash", "expiresAt", "revokedAt"
FROM "RefreshSession"
WHERE "tokenHash" = :tokenHash
