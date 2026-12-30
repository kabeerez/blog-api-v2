UPDATE "Article"
SET
  title = coalesce(:title::nullable(text), title),
  text = coalesce(:text::nullable(text), text),
  "updatedAt" = timezone('UTC', now())
WHERE id = :id AND "authorId" = :authorId
RETURNING id, title, text, "authorId", "createdAt", "updatedAt"
