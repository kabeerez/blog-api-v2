INSERT INTO "User" (email, name, bio, "passwordHash", "createdAt", "updatedAt")
VALUES (:email, :name, :bio, :passwordHash, timezone('UTC', now()), timezone('UTC', now()))
RETURNING id, email, name, bio
