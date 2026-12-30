UPDATE "RefreshSession"
SET "revokedAt" = timezone('UTC', now())
WHERE id = :id
  AND "tokenHash" = :tokenHash
  AND "revokedAt" IS NULL
  AND "expiresAt" > timezone('UTC', now())
RETURNING id
