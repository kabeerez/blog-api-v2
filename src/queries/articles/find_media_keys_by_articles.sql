SELECT m."key"
FROM "Media" m
JOIN "Article" a ON a.id = m."articleId"
WHERE a."authorId" = :authorId
  AND a.id = ANY(:ids::int[])
