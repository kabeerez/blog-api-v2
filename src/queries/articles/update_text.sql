UPDATE "Article"
SET text = :text, "updatedAt" = timezone('UTC', now())
WHERE id = :id AND "authorId" = :authorId
RETURNING id
