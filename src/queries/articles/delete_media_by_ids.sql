DELETE FROM "Media"
WHERE "articleId" = :articleId
  AND id = ANY(:ids::int[])
RETURNING id
