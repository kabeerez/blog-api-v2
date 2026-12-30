SELECT
  a.id,
  a.title,
  a.text,
  a."authorId",
  a."createdAt",
  a."updatedAt",
  ARRAY(
    SELECT r
    FROM (
      SELECT m.id, m."key", m."mimeType", m.size, m."articleId", m."createdAt"
      FROM "Media" m
      WHERE m."articleId" = a.id
      ORDER BY m.id
    ) r
  ) AS media
FROM "Article" a
WHERE a."authorId" = :authorId
  AND (
    :search::nullable(text) IS NULL
    OR strpos(lower(a.title), lower(:search::nullable(text))) > 0
  )
ORDER BY a.id
LIMIT :limit::int
OFFSET :offset::int
