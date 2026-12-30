WITH deleted AS (
  DELETE FROM "Article"
  WHERE "authorId" = :authorId
    AND id = ANY(:ids::int[])
  RETURNING id
)
SELECT count(*)::int AS count FROM deleted
