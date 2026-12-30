WITH updated AS (
  UPDATE "RefreshSession"
  SET "tokenHash" = :newTokenHash, "expiresAt" = :expiresAt
  WHERE id = :id
    AND "tokenHash" = :tokenHash
    AND "revokedAt" IS NULL
    AND "expiresAt" > timezone('UTC', now())
  RETURNING id
)
SELECT count(*)::int AS count FROM updated
