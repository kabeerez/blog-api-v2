SELECT id, email, name, bio, role, "passwordHash"
FROM "User"
WHERE email = :email
