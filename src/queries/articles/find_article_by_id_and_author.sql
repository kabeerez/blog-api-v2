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
WHERE a.id = :id AND a."authorId" = :authorId
