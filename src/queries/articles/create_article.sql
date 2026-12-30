INSERT INTO "Article" (title, text, "authorId", "createdAt", "updatedAt")
VALUES (:title, :text, :authorId, timezone('UTC', now()), timezone('UTC', now()))
RETURNING id, title, text, "authorId", "createdAt", "updatedAt"
