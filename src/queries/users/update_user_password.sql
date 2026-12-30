UPDATE "User"
SET "passwordHash" = :passwordHash, "updatedAt" = timezone('UTC', now())
WHERE id = :id
RETURNING id
