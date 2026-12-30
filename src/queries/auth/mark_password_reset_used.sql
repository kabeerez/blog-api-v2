UPDATE "PasswordReset"
SET "usedAt" = timezone('UTC', now())
WHERE "tokenHash" = :tokenHash
  AND "userId" = :userId
RETURNING id
