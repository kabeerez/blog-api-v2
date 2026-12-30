DELETE FROM "Article"
WHERE id = :id AND "authorId" = :authorId
RETURNING id
