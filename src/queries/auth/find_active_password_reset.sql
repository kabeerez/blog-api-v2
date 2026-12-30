SELECT
  pr.id,
  pr."userId",
  pr."tokenHash",
  u."passwordHash"
FROM "PasswordReset" pr
JOIN "User" u ON u.id = pr."userId"
WHERE pr."tokenHash" = :tokenHash
  AND pr."usedAt" IS NULL
  AND pr."expiresAt" > timezone('UTC', now())
