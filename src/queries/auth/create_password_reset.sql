INSERT INTO "PasswordReset" (id, "userId", "tokenHash", "expiresAt", "createdAt")
VALUES (gen_random_uuid()::text, :userId, :tokenHash, :expiresAt, timezone('UTC', now()))
RETURNING id
