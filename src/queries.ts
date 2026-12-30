// Written by `reylo generate:typescript` from src/queries: edit the queries and run it again, never this file.
import * as reylo from "reylo/module";
import type { Query, QueryColumns } from "reylo";
type Id<T, K extends string> = T & { readonly "~reylo:id"?: K };

/**
 * ```sql
 * INSERT INTO "Article" (title, text, "authorId", "createdAt", "updatedAt")
 * VALUES (:title, :text, :authorId, timezone('UTC', now()), timezone('UTC', now()))
 * RETURNING id, title, text, "authorId", "createdAt", "updatedAt"
 * ```
 */
export const createArticle = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "INSERT INTO \"Article\" (title, text, \"authorId\", \"createdAt\", \"updatedAt\")\nVALUES (:title, :text, :authorId, timezone('UTC', now()), timezone('UTC', now()))\nRETURNING id, title, text, \"authorId\", \"createdAt\", \"updatedAt\"\n",
  params: ["title","text","authorId"],
  cardinality: "one",
  text: "INSERT INTO \"Article\" (title, text, \"authorId\", \"createdAt\", \"updatedAt\")\nVALUES ($1, $2, $3, timezone('UTC', now()), timezone('UTC', now()))\nRETURNING id, title, text, \"authorId\", \"createdAt\", \"updatedAt\"",
  order: ["title","text","authorId"],
  marks: [[82,84],[86,88],[90,92]],
  inputs: {"title":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"text":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"authorId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false}},
  columns: [["id","int"],["title","text"],["text","text"],["authorId","int"],["createdAt","timestamp"],["updatedAt","timestamp"]],
  readers: { int: reylo.readNumber, timestamp: reylo.readTimestamp },
  row: (v) => ({ "id": v[0], "title": v[1], "text": v[2], "authorId": v[3], "createdAt": v[4], "updatedAt": v[5] }),
  source: "src/queries/articles/create_article.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<createArticle.Params, createArticle.Row, "one", "postgres", createArticle.QueryError> & QueryColumns<createArticle.Row> & {
  readonly source: string;
  readonly "~standard": createArticle.StandardQuery;
};
export declare namespace createArticle {
  type Params = { title: string; text: string; authorId: Id<number, "public.\"User\".id"> };
  type Row = { id: Id<number, "public.\"Article\".id">; title: string; text: string; authorId: Id<number, "public.\"User\".id">; createdAt: string; updatedAt: string };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "authorId" | "createdAt" | "id" | "text" | "title" | "updatedAt"; table: "Article" };
    "23503": { constraint: "Article_authorId_fkey"; table: "Article" | "User" };
    "23505": { constraint: "Article_pkey"; table: "Article" };
    "23514": { table: "Article" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"Article\".id"> }, { readonly name: "title"; decode(value: string): string }, { readonly name: "text"; decode(value: string): string }, { readonly name: "authorId"; decode(value: string): Id<number, "public.\"User\".id"> }, { readonly name: "createdAt"; decode(value: string): string }, { readonly name: "updatedAt"; decode(value: string): string }] } }
}

/**
 * ```sql
 * INSERT INTO "PasswordReset" (id, "userId", "tokenHash", "expiresAt", "createdAt")
 * VALUES (gen_random_uuid()::text, :userId, :tokenHash, :expiresAt, timezone('UTC', now()))
 * RETURNING id
 * ```
 */
export const createPasswordReset = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "INSERT INTO \"PasswordReset\" (id, \"userId\", \"tokenHash\", \"expiresAt\", \"createdAt\")\nVALUES (gen_random_uuid()::text, :userId, :tokenHash, :expiresAt, timezone('UTC', now()))\nRETURNING id\n",
  params: ["userId","tokenHash","expiresAt"],
  cardinality: "one",
  text: "INSERT INTO \"PasswordReset\" (id, \"userId\", \"tokenHash\", \"expiresAt\", \"createdAt\")\nVALUES (gen_random_uuid()::text, $1, $2, $3, timezone('UTC', now()))\nRETURNING id",
  order: ["userId","tokenHash","expiresAt"],
  marks: [[115,117],[119,121],[123,125]],
  inputs: {"userId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"tokenHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"expiresAt":{"type":{"kind":"datetime","tick":"1/1000","min":"-4713-11-24T00:00:00","max":"+294276-12-31T23:59:59.999","infinity":true,"label":"timestamp"},"kind":"timestamp","nullable":false}},
  columns: [["id","text"]],
  row: (v) => ({ "id": v[0] }),
  valueChecks: { time: reylo.timeCheck },
  source: "src/queries/auth/create_password_reset.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<createPasswordReset.Params, createPasswordReset.Row, "one", "postgres", createPasswordReset.QueryError> & QueryColumns<createPasswordReset.Row> & {
  readonly source: string;
  readonly "~standard": createPasswordReset.StandardQuery;
};
export declare namespace createPasswordReset {
  type Params = { userId: Id<number, "public.\"User\".id">; tokenHash: string; expiresAt: string };
  type Row = { id: Id<string, "public.\"PasswordReset\".id"> };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "createdAt" | "expiresAt" | "id" | "tokenHash" | "userId"; table: "PasswordReset" };
    "23503": { constraint: "PasswordReset_userId_fkey"; table: "PasswordReset" | "User" };
    "23505": { constraint: "PasswordReset_pkey" | "PasswordReset_tokenHash_key"; table: "PasswordReset" };
    "23514": { table: "PasswordReset" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<string, "public.\"PasswordReset\".id"> }] } }
}

/**
 * ```sql
 * INSERT INTO "RefreshSession" ("userId", "tokenHash", "expiresAt")
 * VALUES (:userId, :tokenHash, :expiresAt)
 * RETURNING id
 * ```
 */
export const createRefreshSession = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "INSERT INTO \"RefreshSession\" (\"userId\", \"tokenHash\", \"expiresAt\")\nVALUES (:userId, :tokenHash, :expiresAt)\nRETURNING id\n",
  params: ["userId","tokenHash","expiresAt"],
  cardinality: "one",
  text: "INSERT INTO \"RefreshSession\" (\"userId\", \"tokenHash\", \"expiresAt\")\nVALUES ($1, $2, $3)\nRETURNING id",
  order: ["userId","tokenHash","expiresAt"],
  marks: [[74,76],[78,80],[82,84]],
  inputs: {"userId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"tokenHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"expiresAt":{"type":{"kind":"datetime","tick":"1/1000","min":"-4713-11-24T00:00:00","max":"+294276-12-31T23:59:59.999","infinity":true,"label":"timestamp"},"kind":"timestamp","nullable":false}},
  columns: [["id","int"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0] }),
  valueChecks: { time: reylo.timeCheck },
  source: "src/queries/auth/create_refresh_session.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<createRefreshSession.Params, createRefreshSession.Row, "one", "postgres", createRefreshSession.QueryError> & QueryColumns<createRefreshSession.Row> & {
  readonly source: string;
  readonly "~standard": createRefreshSession.StandardQuery;
};
export declare namespace createRefreshSession {
  type Params = { userId: Id<number, "public.\"User\".id">; tokenHash: string; expiresAt: string };
  type Row = { id: Id<number, "public.\"RefreshSession\".id"> };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "expiresAt" | "id" | "tokenHash" | "userId"; table: "RefreshSession" };
    "23503": { constraint: "RefreshSession_userId_fkey"; table: "RefreshSession" | "User" };
    "23505": { constraint: "RefreshSession_pkey" | "RefreshSession_tokenHash_key"; table: "RefreshSession" };
    "23514": { table: "RefreshSession" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"RefreshSession\".id"> }] } }
}

/**
 * ```sql
 * INSERT INTO "User" (email, name, bio, "passwordHash", "createdAt", "updatedAt")
 * VALUES (:email, :name, :bio, :passwordHash, timezone('UTC', now()), timezone('UTC', now()))
 * RETURNING id, email, name, bio
 * ```
 */
export const createUser = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "INSERT INTO \"User\" (email, name, bio, \"passwordHash\", \"createdAt\", \"updatedAt\")\nVALUES (:email, :name, :bio, :passwordHash, timezone('UTC', now()), timezone('UTC', now()))\nRETURNING id, email, name, bio\n",
  params: ["email","name","bio","passwordHash"],
  cardinality: "one",
  text: "INSERT INTO \"User\" (email, name, bio, \"passwordHash\", \"createdAt\", \"updatedAt\")\nVALUES ($1, $2, $3, $4, timezone('UTC', now()), timezone('UTC', now()))\nRETURNING id, email, name, bio",
  order: ["email","name","bio","passwordHash"],
  marks: [[88,90],[92,94],[96,98],[100,102]],
  inputs: {"email":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"name":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"bio":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":true},"passwordHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false}},
  columns: [["id","int"],["email","text"],["name","text"],["bio","text"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0], "email": v[1], "name": v[2], "bio": v[3] }),
  source: "src/queries/users/create_user.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<createUser.Params, createUser.Row, "one", "postgres", createUser.QueryError> & QueryColumns<createUser.Row> & {
  readonly source: string;
  readonly "~standard": createUser.StandardQuery;
};
export declare namespace createUser {
  type Params = { email: string; name: string; bio?: string | null; passwordHash: string };
  type Row = { id: Id<number, "public.\"User\".id">; email: string; name: string; bio: string | null };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "createdAt" | "email" | "id" | "name" | "passwordHash" | "role" | "updatedAt"; table: "User" };
    "23505": { constraint: "User_email_key" | "User_pkey"; table: "User" };
    "23514": { table: "User" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"User\".id"> }, { readonly name: "email"; decode(value: string): string }, { readonly name: "name"; decode(value: string): string }, { readonly name: "bio"; decode(value: string): string }] } }
}

/**
 * ```sql
 * DELETE FROM "Article"
 * WHERE id = :id AND "authorId" = :authorId
 * RETURNING id
 * ```
 */
export const deleteArticleById = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "DELETE FROM \"Article\"\nWHERE id = :id AND \"authorId\" = :authorId\nRETURNING id\n",
  params: ["id","authorId"],
  cardinality: "maybeOne",
  text: "DELETE FROM \"Article\"\nWHERE id = $1 AND \"authorId\" = $2\nRETURNING id",
  order: ["id","authorId"],
  marks: [[33,35],[53,55]],
  inputs: {"id":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"authorId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false}},
  columns: [["id","int"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0] }),
  source: "src/queries/articles/delete_article_by_id.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<deleteArticleById.Params, deleteArticleById.Row, "maybeOne", "postgres", deleteArticleById.QueryError> & QueryColumns<deleteArticleById.Row> & {
  readonly source: string;
  readonly "~standard": deleteArticleById.StandardQuery;
};
export declare namespace deleteArticleById {
  type Params = { id: Id<number, "public.\"Article\".id">; authorId: Id<number, "public.\"User\".id"> };
  type Row = { id: Id<number, "public.\"Article\".id"> };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "articleId" | "authorId" | "createdAt" | "id" | "key" | "mimeType" | "size" | "text" | "title" | "updatedAt"; table: "Article" | "Media" };
    "23503": { constraint: "Article_authorId_fkey" | "Media_articleId_fkey"; table: "Article" | "Media" | "User" };
    "23505": { constraint: "Article_pkey" | "Media_key_key" | "Media_pkey"; table: "Article" | "Media" };
    "23514": { table: "Article" | "Media" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"Article\".id"> }] } }
}

/**
 * ```sql
 * WITH deleted AS (
 *   DELETE FROM "Article"
 *   WHERE "authorId" = :authorId
 *     AND id = ANY(:ids::int[])
 *   RETURNING id
 * )
 * SELECT count(*)::int AS count FROM deleted
 * ```
 */
export const deleteArticlesMany = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "WITH deleted AS (\n  DELETE FROM \"Article\"\n  WHERE \"authorId\" = :authorId\n    AND id = ANY(:ids::int[])\n  RETURNING id\n)\nSELECT count(*)::int AS count FROM deleted\n",
  params: ["authorId","ids"],
  cardinality: "one",
  text: "WITH deleted AS (\n  DELETE FROM \"Article\"\n  WHERE \"authorId\" = $1\n    AND id = ANY($2::int[])\n  RETURNING id\n)\nSELECT count(*)::int AS count FROM deleted",
  order: ["authorId","ids"],
  marks: [[63,65],[83,85]],
  inputs: {"authorId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"ids":{"type":{"kind":"array","element":{"type":{"kind":"integer","bits":32,"label":"int4"},"nullable":true},"label":"_int4"},"kind":"int[]","nullable":false}},
  columns: [["count","int"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "count": v[0] }),
  outer: {"writes":true},
  source: "src/queries/articles/delete_articles_many.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<deleteArticlesMany.Params, deleteArticlesMany.Row, "one", "postgres", deleteArticlesMany.QueryError> & QueryColumns<deleteArticlesMany.Row> & {
  readonly source: string;
  readonly "~standard": deleteArticlesMany.StandardQuery;
};
export declare namespace deleteArticlesMany {
  type Params = { authorId: number; ids: number[] };
  type Row = { count: number };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "articleId" | "authorId" | "createdAt" | "id" | "key" | "mimeType" | "size" | "text" | "title" | "updatedAt"; table: "Article" | "Media" };
    "23503": { constraint: "Article_authorId_fkey" | "Media_articleId_fkey"; table: "Article" | "Media" | "User" };
    "23505": { constraint: "Article_pkey" | "Media_key_key" | "Media_pkey"; table: "Article" | "Media" };
    "23514": { table: "Article" | "Media" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "count"; decode(value: string): number }] } }
}

/**
 * ```sql
 * DELETE FROM "Media"
 * WHERE "articleId" = :articleId
 *   AND id = ANY(:ids::int[])
 * RETURNING id
 * ```
 */
export const deleteMediaByIds = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "DELETE FROM \"Media\"\nWHERE \"articleId\" = :articleId\n  AND id = ANY(:ids::int[])\nRETURNING id\n",
  params: ["articleId","ids"],
  cardinality: "many",
  text: "DELETE FROM \"Media\"\nWHERE \"articleId\" = $1\n  AND id = ANY($2::int[])\nRETURNING id",
  order: ["articleId","ids"],
  marks: [[40,42],[58,60]],
  inputs: {"articleId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"ids":{"type":{"kind":"array","element":{"type":{"kind":"integer","bits":32,"label":"int4"},"nullable":true},"label":"_int4"},"kind":"int[]","nullable":false}},
  columns: [["id","int"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0] }),
  source: "src/queries/articles/delete_media_by_ids.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<deleteMediaByIds.Params, deleteMediaByIds.Row, "many", "postgres", deleteMediaByIds.QueryError> & QueryColumns<deleteMediaByIds.Row> & {
  readonly source: string;
  readonly "~standard": deleteMediaByIds.StandardQuery;
};
export declare namespace deleteMediaByIds {
  type Params = { articleId: Id<number, "public.\"Article\".id">; ids: number[] };
  type Row = { id: Id<number, "public.\"Media\".id"> };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "articleId" | "createdAt" | "id" | "key" | "mimeType" | "size"; table: "Media" };
    "23503": { constraint: "Media_articleId_fkey"; table: "Article" | "Media" };
    "23505": { constraint: "Media_key_key" | "Media_pkey"; table: "Media" };
    "23514": { table: "Media" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"Media\".id"> }] } }
}

/**
 * ```sql
 * SELECT
 *   pr.id,
 *   pr."userId",
 *   pr."tokenHash",
 *   u."passwordHash"
 * FROM "PasswordReset" pr
 * JOIN "User" u ON u.id = pr."userId"
 * WHERE pr."tokenHash" = :tokenHash
 *   AND pr."usedAt" IS NULL
 *   AND pr."expiresAt" > timezone('UTC', now())
 * ```
 */
export const findActivePasswordReset = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "SELECT\n  pr.id,\n  pr.\"userId\",\n  pr.\"tokenHash\",\n  u.\"passwordHash\"\nFROM \"PasswordReset\" pr\nJOIN \"User\" u ON u.id = pr.\"userId\"\nWHERE pr.\"tokenHash\" = :tokenHash\n  AND pr.\"usedAt\" IS NULL\n  AND pr.\"expiresAt\" > timezone('UTC', now())\n",
  params: ["tokenHash"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "SELECT\n  pr.id,\n  pr.\"userId\",\n  pr.\"tokenHash\",\n  u.\"passwordHash\"\nFROM \"PasswordReset\" pr\nJOIN \"User\" u ON u.id = pr.\"userId\"\nWHERE pr.\"tokenHash\" = $1\n  AND pr.\"usedAt\" IS NULL\n  AND pr.\"expiresAt\" > timezone('UTC', now())",
  order: ["tokenHash"],
  marks: [[151,153]],
  inputs: {"tokenHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false}},
  columns: [["id","text"],["userId","int"],["tokenHash","text"],["passwordHash","text"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0], "userId": v[1], "tokenHash": v[2], "passwordHash": v[3] }),
  outer: {},
  source: "src/queries/auth/find_active_password_reset.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<findActivePasswordReset.Params, findActivePasswordReset.Row, "maybeOne", "postgres", findActivePasswordReset.QueryError> & QueryColumns<findActivePasswordReset.Row> & {
  readonly source: string;
  readonly "~standard": findActivePasswordReset.StandardQuery;
};
export declare namespace findActivePasswordReset {
  type Params = { tokenHash: string };
  type Row = { id: Id<string, "public.\"PasswordReset\".id">; userId: Id<number, "public.\"User\".id">; tokenHash: string; passwordHash: string };
  type QueryError = import("reylo").PostgresQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<string, "public.\"PasswordReset\".id"> }, { readonly name: "userId"; decode(value: string): Id<number, "public.\"User\".id"> }, { readonly name: "tokenHash"; decode(value: string): string }, { readonly name: "passwordHash"; decode(value: string): string }] } }
}

/**
 * ```sql
 * SELECT
 *   a.id,
 *   a.title,
 *   a.text,
 *   a."authorId",
 *   a."createdAt",
 *   a."updatedAt",
 *   ARRAY(
 *     SELECT r
 *     FROM (
 *       SELECT m.id, m."key", m."mimeType", m.size, m."articleId", m."createdAt"
 *       FROM "Media" m
 *       WHERE m."articleId" = a.id
 *       ORDER BY m.id
 *     ) r
 *   ) AS media
 * FROM "Article" a
 * WHERE a.id = :id AND a."authorId" = :authorId
 * ```
 */
export const findArticleByIdAndAuthor = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "SELECT\n  a.id,\n  a.title,\n  a.text,\n  a.\"authorId\",\n  a.\"createdAt\",\n  a.\"updatedAt\",\n  ARRAY(\n    SELECT r\n    FROM (\n      SELECT m.id, m.\"key\", m.\"mimeType\", m.size, m.\"articleId\", m.\"createdAt\"\n      FROM \"Media\" m\n      WHERE m.\"articleId\" = a.id\n      ORDER BY m.id\n    ) r\n  ) AS media\nFROM \"Article\" a\nWHERE a.id = :id AND a.\"authorId\" = :authorId\n",
  params: ["id","authorId"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "SELECT\n  a.id,\n  a.title,\n  a.text,\n  a.\"authorId\",\n  a.\"createdAt\",\n  a.\"updatedAt\",\n  ARRAY(\n    SELECT r\n    FROM (\n      SELECT m.id, m.\"key\", m.\"mimeType\", m.size, m.\"articleId\", m.\"createdAt\"\n      FROM \"Media\" m\n      WHERE m.\"articleId\" = a.id\n      ORDER BY m.id\n    ) r\n  ) AS media\nFROM \"Article\" a\nWHERE a.id = $1 AND a.\"authorId\" = $2",
  order: ["id","authorId"],
  marks: [[323,325],[345,347]],
  inputs: {"id":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"authorId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false}},
  columns: [["id","int"],["title","text"],["text","text"],["authorId","int"],["createdAt","timestamp"],["updatedAt","timestamp"],["media","(\"record\",[\"id\",\"int\"],[\"key\",\"text\"],[\"mimeType\",\"text\"],[\"size\",\"int\"],[\"articleId\",\"int\"],[\"createdAt\",\"timestamp\"])[]"]],
  postgresTypes: reylo.postgresTypes,
  readers: { int: reylo.readNumber, timestamp: reylo.readTimestamp },
  row: (v) => ({ "id": v[0], "title": v[1], "text": v[2], "authorId": v[3], "createdAt": v[4], "updatedAt": v[5], "media": v[6] }),
  dimensions: reylo.arrayDimensions,
  outer: {},
  source: "src/queries/articles/find_article_by_id_and_author.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<findArticleByIdAndAuthor.Params, findArticleByIdAndAuthor.Row, "maybeOne", "postgres", findArticleByIdAndAuthor.QueryError> & QueryColumns<findArticleByIdAndAuthor.Row> & {
  readonly source: string;
  readonly "~standard": findArticleByIdAndAuthor.StandardQuery;
};
export declare namespace findArticleByIdAndAuthor {
  type Params = { id: Id<number, "public.\"Article\".id">; authorId: Id<number, "public.\"User\".id"> };
  type Row = { id: Id<number, "public.\"Article\".id">; title: string; text: string; authorId: Id<number, "public.\"User\".id">; createdAt: string; updatedAt: string; media: { id: number; key: string; mimeType: string; size: number; articleId: number; createdAt: string }[] };
  type QueryError = import("reylo").PostgresQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"Article\".id"> }, { readonly name: "title"; decode(value: string): string }, { readonly name: "text"; decode(value: string): string }, { readonly name: "authorId"; decode(value: string): Id<number, "public.\"User\".id"> }, { readonly name: "createdAt"; decode(value: string): string }, { readonly name: "updatedAt"; decode(value: string): string }, { readonly name: "media"; decode(value: string): { id: number; key: string; mimeType: string; size: number; articleId: number; createdAt: string }[] }] } }
}

/**
 * ```sql
 * SELECT
 *   a.id,
 *   a.title,
 *   a.text,
 *   a."authorId",
 *   a."createdAt",
 *   a."updatedAt",
 *   ARRAY(
 *     SELECT r
 *     FROM (
 *       SELECT m.id, m."key", m."mimeType", m.size, m."articleId", m."createdAt"
 *       FROM "Media" m
 *       WHERE m."articleId" = a.id
 *       ORDER BY m.id
 *     ) r
 *   ) AS media
 * FROM "Article" a
 * WHERE a."authorId" = :authorId
 *   AND (
 *     :search::nullable(text) IS NULL
 *     OR strpos(lower(a.title), lower(:search::nullable(text))) > 0
 *   )
 * ORDER BY a.id
 * LIMIT :limit::int
 * OFFSET :offset::int
 * ```
 */
export const findArticlesMany = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "SELECT\n  a.id,\n  a.title,\n  a.text,\n  a.\"authorId\",\n  a.\"createdAt\",\n  a.\"updatedAt\",\n  ARRAY(\n    SELECT r\n    FROM (\n      SELECT m.id, m.\"key\", m.\"mimeType\", m.size, m.\"articleId\", m.\"createdAt\"\n      FROM \"Media\" m\n      WHERE m.\"articleId\" = a.id\n      ORDER BY m.id\n    ) r\n  ) AS media\nFROM \"Article\" a\nWHERE a.\"authorId\" = :authorId\n  AND (\n    :search::nullable(text) IS NULL\n    OR strpos(lower(a.title), lower(:search::nullable(text))) > 0\n  )\nORDER BY a.id\nLIMIT :limit::int\nOFFSET :offset::int\n",
  params: ["authorId","search","limit","offset"],
  cardinality: "many",
  readOnly: true,
  text: "SELECT\n  a.id,\n  a.title,\n  a.text,\n  a.\"authorId\",\n  a.\"createdAt\",\n  a.\"updatedAt\",\n  ARRAY(\n    SELECT r\n    FROM (\n      SELECT m.id, m.\"key\", m.\"mimeType\", m.size, m.\"articleId\", m.\"createdAt\"\n      FROM \"Media\" m\n      WHERE m.\"articleId\" = a.id\n      ORDER BY m.id\n    ) r\n  ) AS media\nFROM \"Article\" a\nWHERE a.\"authorId\" = $1\n  AND (\n    $2::text IS NULL\n    OR strpos(lower(a.title), lower($2::text)) > 0\n  )\nORDER BY a.id\nLIMIT $3::int\nOFFSET $4::int",
  order: ["authorId","search","limit","offset"],
  marks: [[331,333],[346,348],[399,401],[438,440],[453,455]],
  inputs: {"authorId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"search":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":true},"limit":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"offset":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false}},
  columns: [["id","int"],["title","text"],["text","text"],["authorId","int"],["createdAt","timestamp"],["updatedAt","timestamp"],["media","(\"record\",[\"id\",\"int\"],[\"key\",\"text\"],[\"mimeType\",\"text\"],[\"size\",\"int\"],[\"articleId\",\"int\"],[\"createdAt\",\"timestamp\"])[]"]],
  postgresTypes: reylo.postgresTypes,
  readers: { int: reylo.readNumber, timestamp: reylo.readTimestamp },
  row: (v) => ({ "id": v[0], "title": v[1], "text": v[2], "authorId": v[3], "createdAt": v[4], "updatedAt": v[5], "media": v[6] }),
  dimensions: reylo.arrayDimensions,
  key: ["id"],
  ordered: true,
  outer: {"order":true,"limit":true},
  source: "src/queries/articles/find_articles_many.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<findArticlesMany.Params, findArticlesMany.Row, "many", "postgres", findArticlesMany.QueryError> & QueryColumns<findArticlesMany.Row> & {
  readonly source: string;
  readonly "~standard": findArticlesMany.StandardQuery;
};
export declare namespace findArticlesMany {
  type Params = { authorId: Id<number, "public.\"User\".id">; search?: string | null; limit: number; offset: number };
  type Row = { id: Id<number, "public.\"Article\".id">; title: string; text: string; authorId: Id<number, "public.\"User\".id">; createdAt: string; updatedAt: string; media: { id: number; key: string; mimeType: string; size: number; articleId: number; createdAt: string }[] };
  type QueryError = import("reylo").PostgresQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"Article\".id"> }, { readonly name: "title"; decode(value: string): string }, { readonly name: "text"; decode(value: string): string }, { readonly name: "authorId"; decode(value: string): Id<number, "public.\"User\".id"> }, { readonly name: "createdAt"; decode(value: string): string }, { readonly name: "updatedAt"; decode(value: string): string }, { readonly name: "media"; decode(value: string): { id: number; key: string; mimeType: string; size: number; articleId: number; createdAt: string }[] }]; readonly ordered: true } }
}

/**
 * ```sql
 * SELECT m."key"
 * FROM "Media" m
 * JOIN "Article" a ON a.id = m."articleId"
 * WHERE a."authorId" = :authorId
 *   AND a.id = ANY(:ids::int[])
 * ```
 */
export const findMediaKeysByArticles = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "SELECT m.\"key\"\nFROM \"Media\" m\nJOIN \"Article\" a ON a.id = m.\"articleId\"\nWHERE a.\"authorId\" = :authorId\n  AND a.id = ANY(:ids::int[])\n",
  params: ["authorId","ids"],
  cardinality: "many",
  readOnly: true,
  text: "SELECT m.\"key\"\nFROM \"Media\" m\nJOIN \"Article\" a ON a.id = m.\"articleId\"\nWHERE a.\"authorId\" = $1\n  AND a.id = ANY($2::int[])",
  order: ["authorId","ids"],
  marks: [[92,94],[112,114]],
  inputs: {"authorId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"ids":{"type":{"kind":"array","element":{"type":{"kind":"integer","bits":32,"label":"int4"},"nullable":true},"label":"_int4"},"kind":"int[]","nullable":false}},
  columns: [["key","text"]],
  row: (v) => ({ "key": v[0] }),
  key: ["key"],
  outer: {},
  source: "src/queries/articles/find_media_keys_by_articles.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<findMediaKeysByArticles.Params, findMediaKeysByArticles.Row, "many", "postgres", findMediaKeysByArticles.QueryError> & QueryColumns<findMediaKeysByArticles.Row> & {
  readonly source: string;
  readonly "~standard": findMediaKeysByArticles.StandardQuery;
};
export declare namespace findMediaKeysByArticles {
  type Params = { authorId: Id<number, "public.\"User\".id">; ids: number[] };
  type Row = { key: string };
  type QueryError = import("reylo").PostgresQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "key"; decode(value: string): string }] } }
}

/**
 * ```sql
 * SELECT id, "userId", "tokenHash", "expiresAt", "revokedAt"
 * FROM "RefreshSession"
 * WHERE "tokenHash" = :tokenHash
 * ```
 */
export const findRefreshSessionByHash = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "SELECT id, \"userId\", \"tokenHash\", \"expiresAt\", \"revokedAt\"\nFROM \"RefreshSession\"\nWHERE \"tokenHash\" = :tokenHash\n",
  params: ["tokenHash"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "SELECT id, \"userId\", \"tokenHash\", \"expiresAt\", \"revokedAt\"\nFROM \"RefreshSession\"\nWHERE \"tokenHash\" = $1",
  order: ["tokenHash"],
  marks: [[101,103]],
  inputs: {"tokenHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false}},
  columns: [["id","int"],["userId","int"],["tokenHash","text"],["expiresAt","timestamp"],["revokedAt","timestamp"]],
  readers: { int: reylo.readNumber, timestamp: reylo.readTimestamp },
  row: (v) => ({ "id": v[0], "userId": v[1], "tokenHash": v[2], "expiresAt": v[3], "revokedAt": v[4] }),
  outer: {},
  source: "src/queries/auth/find_refresh_session_by_hash.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<findRefreshSessionByHash.Params, findRefreshSessionByHash.Row, "maybeOne", "postgres", findRefreshSessionByHash.QueryError> & QueryColumns<findRefreshSessionByHash.Row> & {
  readonly source: string;
  readonly "~standard": findRefreshSessionByHash.StandardQuery;
};
export declare namespace findRefreshSessionByHash {
  type Params = { tokenHash: string };
  type Row = { id: Id<number, "public.\"RefreshSession\".id">; userId: Id<number, "public.\"User\".id">; tokenHash: string; expiresAt: string; revokedAt: string | null };
  type QueryError = import("reylo").PostgresQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"RefreshSession\".id"> }, { readonly name: "userId"; decode(value: string): Id<number, "public.\"User\".id"> }, { readonly name: "tokenHash"; decode(value: string): string }, { readonly name: "expiresAt"; decode(value: string): string }, { readonly name: "revokedAt"; decode(value: string): string }] } }
}

/**
 * ```sql
 * SELECT id, email, name, bio, role, "passwordHash"
 * FROM "User"
 * WHERE email = :email
 * ```
 */
export const findUserByEmail = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "SELECT id, email, name, bio, role, \"passwordHash\"\nFROM \"User\"\nWHERE email = :email\n",
  params: ["email"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "SELECT id, email, name, bio, role, \"passwordHash\"\nFROM \"User\"\nWHERE email = $1",
  order: ["email"],
  marks: [[76,78]],
  inputs: {"email":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false}},
  columns: [["id","int"],["email","text"],["name","text"],["bio","text"],["role","text"],["passwordHash","text"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0], "email": v[1], "name": v[2], "bio": v[3], "role": v[4], "passwordHash": v[5] }),
  outer: {},
  source: "src/queries/users/find_user_by_email.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<findUserByEmail.Params, findUserByEmail.Row, "maybeOne", "postgres", findUserByEmail.QueryError> & QueryColumns<findUserByEmail.Row> & {
  readonly source: string;
  readonly "~standard": findUserByEmail.StandardQuery;
};
export declare namespace findUserByEmail {
  type Params = { email: string };
  type Row = { id: Id<number, "public.\"User\".id">; email: string; name: string; bio: string | null; role: "USER" | "ADMIN"; passwordHash: string };
  type QueryError = import("reylo").PostgresQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"User\".id"> }, { readonly name: "email"; decode(value: string): string }, { readonly name: "name"; decode(value: string): string }, { readonly name: "bio"; decode(value: string): string }, { readonly name: "role"; decode(value: string): "USER" | "ADMIN" }, { readonly name: "passwordHash"; decode(value: string): string }] } }
}

/**
 * ```sql
 * SELECT id, email, name, bio, role, "passwordHash"
 * FROM "User"
 * WHERE id = :id
 * ```
 */
export const findUserById = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "SELECT id, email, name, bio, role, \"passwordHash\"\nFROM \"User\"\nWHERE id = :id\n",
  params: ["id"],
  cardinality: "maybeOne",
  readOnly: true,
  text: "SELECT id, email, name, bio, role, \"passwordHash\"\nFROM \"User\"\nWHERE id = $1",
  order: ["id"],
  marks: [[73,75]],
  inputs: {"id":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false}},
  columns: [["id","int"],["email","text"],["name","text"],["bio","text"],["role","text"],["passwordHash","text"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0], "email": v[1], "name": v[2], "bio": v[3], "role": v[4], "passwordHash": v[5] }),
  outer: {},
  source: "src/queries/users/find_user_by_id.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<findUserById.Params, findUserById.Row, "maybeOne", "postgres", findUserById.QueryError> & QueryColumns<findUserById.Row> & {
  readonly source: string;
  readonly "~standard": findUserById.StandardQuery;
};
export declare namespace findUserById {
  type Params = { id: Id<number, "public.\"User\".id"> };
  type Row = { id: Id<number, "public.\"User\".id">; email: string; name: string; bio: string | null; role: "USER" | "ADMIN"; passwordHash: string };
  type QueryError = import("reylo").PostgresQueryError<{}>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"User\".id"> }, { readonly name: "email"; decode(value: string): string }, { readonly name: "name"; decode(value: string): string }, { readonly name: "bio"; decode(value: string): string }, { readonly name: "role"; decode(value: string): "USER" | "ADMIN" }, { readonly name: "passwordHash"; decode(value: string): string }] } }
}

/**
 * ```sql
 * INSERT INTO "Media" ("key", "mimeType", size, "articleId", "createdAt")
 * SELECT m."key", m."mimeType", m.size, :articleId::int, timezone('UTC', now())
 * FROM jsonb_to_recordset(:media::jsonb('{
 *   "type": "array",
 *   "items": {
 *     "type": "object",
 *     "properties": {
 *       "key": { "type": "string" },
 *       "mimeType": { "type": "string" },
 *       "size": { "type": "integer" }
 *     },
 *     "required": ["key", "mimeType", "size"],
 *     "additionalProperties": false
 *   }
 * }')) AS m("key" text, "mimeType" text, size int)
 * RETURNING id, "key", "mimeType", size, "articleId", "createdAt"
 * ```
 */
export const insertMedia = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "INSERT INTO \"Media\" (\"key\", \"mimeType\", size, \"articleId\", \"createdAt\")\nSELECT m.\"key\", m.\"mimeType\", m.size, :articleId::int, timezone('UTC', now())\nFROM jsonb_to_recordset(:media::jsonb('{\n  \"type\": \"array\",\n  \"items\": {\n    \"type\": \"object\",\n    \"properties\": {\n      \"key\": { \"type\": \"string\" },\n      \"mimeType\": { \"type\": \"string\" },\n      \"size\": { \"type\": \"integer\" }\n    },\n    \"required\": [\"key\", \"mimeType\", \"size\"],\n    \"additionalProperties\": false\n  }\n}')) AS m(\"key\" text, \"mimeType\" text, size int)\nRETURNING id, \"key\", \"mimeType\", size, \"articleId\", \"createdAt\"\n",
  params: ["articleId","media"],
  cardinality: "many",
  text: "INSERT INTO \"Media\" (\"key\", \"mimeType\", size, \"articleId\", \"createdAt\")\nSELECT m.\"key\", m.\"mimeType\", m.size, $1::int, timezone('UTC', now())\nFROM jsonb_to_recordset($2::jsonb) AS m(\"key\" text, \"mimeType\" text, size int)\nRETURNING id, \"key\", \"mimeType\", size, \"articleId\", \"createdAt\"",
  order: ["articleId","media"],
  marks: [[110,112],[166,168]],
  inputs: {"articleId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"media":{"type":{"kind":"json","schema":{"type":"array","items":{"type":"object","properties":{"key":{"type":"string"},"mimeType":{"type":"string"},"size":{"type":"integer"}},"required":["key","mimeType","size"],"additionalProperties":false},"$schema":"https://json-schema.org/draft/2020-12/schema"},"label":"jsonb"},"kind":"json","schema":{"type":"array","items":{"type":"object","properties":{"key":{"type":"string"},"mimeType":{"type":"string"},"size":{"type":"integer"}},"required":["key","mimeType","size"],"additionalProperties":false}},"nullable":false}},
  columns: [["id","int"],["key","text"],["mimeType","text"],["size","int"],["articleId","int"],["createdAt","timestamp"]],
  readers: { int: reylo.readNumber, timestamp: reylo.readTimestamp },
  row: (v) => ({ "id": v[0], "key": v[1], "mimeType": v[2], "size": v[3], "articleId": v[4], "createdAt": v[5] }),
  jsonWriter: reylo.jsonWriter,
  source: "src/queries/articles/insert_media.sql",
  sqlcommenter: true,
  checks: reylo.checks,
  drivers: [reylo.pgDriver],
}) as Query<insertMedia.Params, insertMedia.Row, "many", "postgres", insertMedia.QueryError> & QueryColumns<insertMedia.Row> & {
  readonly source: string;
  readonly "~standard": insertMedia.StandardQuery;
};
export declare namespace insertMedia {
  type Params = { articleId: number; media: { key: string; mimeType: string; size: number | bigint }[] };
  type Row = { id: Id<number, "public.\"Media\".id">; key: string; mimeType: string; size: number; articleId: Id<number, "public.\"Article\".id">; createdAt: string };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "articleId" | "createdAt" | "id" | "key" | "mimeType" | "size"; table: "Media" };
    "23503": { constraint: "Media_articleId_fkey"; table: "Article" | "Media" };
    "23505": { constraint: "Media_key_key" | "Media_pkey"; table: "Media" };
    "23514": { table: "Media" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"Media\".id"> }, { readonly name: "key"; decode(value: string): string }, { readonly name: "mimeType"; decode(value: string): string }, { readonly name: "size"; decode(value: string): number }, { readonly name: "articleId"; decode(value: string): Id<number, "public.\"Article\".id"> }, { readonly name: "createdAt"; decode(value: string): string }] } }
}

/**
 * ```sql
 * UPDATE "PasswordReset"
 * SET "usedAt" = timezone('UTC', now())
 * WHERE "tokenHash" = :tokenHash
 *   AND "userId" = :userId
 * RETURNING id
 * ```
 */
export const markPasswordResetUsed = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "UPDATE \"PasswordReset\"\nSET \"usedAt\" = timezone('UTC', now())\nWHERE \"tokenHash\" = :tokenHash\n  AND \"userId\" = :userId\nRETURNING id\n",
  params: ["tokenHash","userId"],
  cardinality: "maybeOne",
  text: "UPDATE \"PasswordReset\"\nSET \"usedAt\" = timezone('UTC', now())\nWHERE \"tokenHash\" = $1\n  AND \"userId\" = $2\nRETURNING id",
  order: ["tokenHash","userId"],
  marks: [[81,83],[101,103]],
  inputs: {"tokenHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"userId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false}},
  columns: [["id","text"]],
  row: (v) => ({ "id": v[0] }),
  source: "src/queries/auth/mark_password_reset_used.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<markPasswordResetUsed.Params, markPasswordResetUsed.Row, "maybeOne", "postgres", markPasswordResetUsed.QueryError> & QueryColumns<markPasswordResetUsed.Row> & {
  readonly source: string;
  readonly "~standard": markPasswordResetUsed.StandardQuery;
};
export declare namespace markPasswordResetUsed {
  type Params = { tokenHash: string; userId: Id<number, "public.\"User\".id"> };
  type Row = { id: Id<string, "public.\"PasswordReset\".id"> };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "createdAt" | "expiresAt" | "id" | "tokenHash" | "userId"; table: "PasswordReset" };
    "23503": { constraint: "PasswordReset_userId_fkey"; table: "PasswordReset" | "User" };
    "23505": { constraint: "PasswordReset_pkey" | "PasswordReset_tokenHash_key"; table: "PasswordReset" };
    "23514": { table: "PasswordReset" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<string, "public.\"PasswordReset\".id"> }] } }
}

/**
 * ```sql
 * UPDATE "RefreshSession"
 * SET "revokedAt" = timezone('UTC', now())
 * WHERE id = :id
 *   AND "tokenHash" = :tokenHash
 *   AND "revokedAt" IS NULL
 *   AND "expiresAt" > timezone('UTC', now())
 * RETURNING id
 * ```
 */
export const revokeRefreshSession = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "UPDATE \"RefreshSession\"\nSET \"revokedAt\" = timezone('UTC', now())\nWHERE id = :id\n  AND \"tokenHash\" = :tokenHash\n  AND \"revokedAt\" IS NULL\n  AND \"expiresAt\" > timezone('UTC', now())\nRETURNING id\n",
  params: ["id","tokenHash"],
  cardinality: "maybeOne",
  text: "UPDATE \"RefreshSession\"\nSET \"revokedAt\" = timezone('UTC', now())\nWHERE id = $1\n  AND \"tokenHash\" = $2\n  AND \"revokedAt\" IS NULL\n  AND \"expiresAt\" > timezone('UTC', now())\nRETURNING id",
  order: ["id","tokenHash"],
  marks: [[76,78],[99,101]],
  inputs: {"id":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"tokenHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false}},
  columns: [["id","int"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0] }),
  source: "src/queries/auth/revoke_refresh_session.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<revokeRefreshSession.Params, revokeRefreshSession.Row, "maybeOne", "postgres", revokeRefreshSession.QueryError> & QueryColumns<revokeRefreshSession.Row> & {
  readonly source: string;
  readonly "~standard": revokeRefreshSession.StandardQuery;
};
export declare namespace revokeRefreshSession {
  type Params = { id: Id<number, "public.\"RefreshSession\".id">; tokenHash: string };
  type Row = { id: Id<number, "public.\"RefreshSession\".id"> };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "expiresAt" | "id" | "tokenHash" | "userId"; table: "RefreshSession" };
    "23503": { constraint: "RefreshSession_userId_fkey"; table: "RefreshSession" | "User" };
    "23505": { constraint: "RefreshSession_pkey" | "RefreshSession_tokenHash_key"; table: "RefreshSession" };
    "23514": { table: "RefreshSession" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"RefreshSession\".id"> }] } }
}

/**
 * ```sql
 * WITH updated AS (
 *   UPDATE "RefreshSession"
 *   SET "tokenHash" = :newTokenHash, "expiresAt" = :expiresAt
 *   WHERE id = :id
 *     AND "tokenHash" = :tokenHash
 *     AND "revokedAt" IS NULL
 *     AND "expiresAt" > timezone('UTC', now())
 *   RETURNING id
 * )
 * SELECT count(*)::int AS count FROM updated
 * ```
 */
export const rotateRefreshSession = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "WITH updated AS (\n  UPDATE \"RefreshSession\"\n  SET \"tokenHash\" = :newTokenHash, \"expiresAt\" = :expiresAt\n  WHERE id = :id\n    AND \"tokenHash\" = :tokenHash\n    AND \"revokedAt\" IS NULL\n    AND \"expiresAt\" > timezone('UTC', now())\n  RETURNING id\n)\nSELECT count(*)::int AS count FROM updated\n",
  params: ["newTokenHash","expiresAt","id","tokenHash"],
  cardinality: "one",
  text: "WITH updated AS (\n  UPDATE \"RefreshSession\"\n  SET \"tokenHash\" = $1, \"expiresAt\" = $2\n  WHERE id = $3\n    AND \"tokenHash\" = $4\n    AND \"revokedAt\" IS NULL\n    AND \"expiresAt\" > timezone('UTC', now())\n  RETURNING id\n)\nSELECT count(*)::int AS count FROM updated",
  order: ["newTokenHash","expiresAt","id","tokenHash"],
  marks: [[64,66],[82,84],[98,100],[123,125]],
  inputs: {"newTokenHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"expiresAt":{"type":{"kind":"datetime","tick":"1/1000","min":"-4713-11-24T00:00:00","max":"+294276-12-31T23:59:59.999","infinity":true,"label":"timestamp"},"kind":"timestamp","nullable":false},"id":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"tokenHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false}},
  columns: [["count","int"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "count": v[0] }),
  valueChecks: { time: reylo.timeCheck },
  outer: {"writes":true},
  source: "src/queries/auth/rotate_refresh_session.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<rotateRefreshSession.Params, rotateRefreshSession.Row, "one", "postgres", rotateRefreshSession.QueryError> & QueryColumns<rotateRefreshSession.Row> & {
  readonly source: string;
  readonly "~standard": rotateRefreshSession.StandardQuery;
};
export declare namespace rotateRefreshSession {
  type Params = { newTokenHash: string; expiresAt: string; id: number; tokenHash: string };
  type Row = { count: number };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "expiresAt" | "id" | "tokenHash" | "userId"; table: "RefreshSession" };
    "23503": { constraint: "RefreshSession_userId_fkey"; table: "RefreshSession" | "User" };
    "23505": { constraint: "RefreshSession_pkey" | "RefreshSession_tokenHash_key"; table: "RefreshSession" };
    "23514": { table: "RefreshSession" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "count"; decode(value: string): number }] } }
}

/**
 * ```sql
 * UPDATE "Article"
 * SET
 *   title = coalesce(:title::nullable(text), title),
 *   text = coalesce(:text::nullable(text), text),
 *   "updatedAt" = timezone('UTC', now())
 * WHERE id = :id AND "authorId" = :authorId
 * RETURNING id, title, text, "authorId", "createdAt", "updatedAt"
 * ```
 */
export const updateArticle = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "UPDATE \"Article\"\nSET\n  title = coalesce(:title::nullable(text), title),\n  text = coalesce(:text::nullable(text), text),\n  \"updatedAt\" = timezone('UTC', now())\nWHERE id = :id AND \"authorId\" = :authorId\nRETURNING id, title, text, \"authorId\", \"createdAt\", \"updatedAt\"\n",
  params: ["title","text","id","authorId"],
  cardinality: "maybeOne",
  text: "UPDATE \"Article\"\nSET\n  title = coalesce($1::text, title),\n  text = coalesce($2::text, text),\n  \"updatedAt\" = timezone('UTC', now())\nWHERE id = $3 AND \"authorId\" = $4\nRETURNING id, title, text, \"authorId\", \"createdAt\", \"updatedAt\"",
  order: ["title","text","id","authorId"],
  marks: [[40,42],[76,78],[143,145],[163,165]],
  inputs: {"title":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":true},"text":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":true},"id":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"authorId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false}},
  columns: [["id","int"],["title","text"],["text","text"],["authorId","int"],["createdAt","timestamp"],["updatedAt","timestamp"]],
  readers: { int: reylo.readNumber, timestamp: reylo.readTimestamp },
  row: (v) => ({ "id": v[0], "title": v[1], "text": v[2], "authorId": v[3], "createdAt": v[4], "updatedAt": v[5] }),
  source: "src/queries/articles/update_article.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<updateArticle.Params, updateArticle.Row, "maybeOne", "postgres", updateArticle.QueryError> & QueryColumns<updateArticle.Row> & {
  readonly source: string;
  readonly "~standard": updateArticle.StandardQuery;
};
export declare namespace updateArticle {
  type Params = { title?: string | null; text?: string | null; id: Id<number, "public.\"Article\".id">; authorId: Id<number, "public.\"User\".id"> };
  type Row = { id: Id<number, "public.\"Article\".id">; title: string; text: string; authorId: Id<number, "public.\"User\".id">; createdAt: string; updatedAt: string };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "articleId" | "authorId" | "createdAt" | "id" | "key" | "mimeType" | "size" | "text" | "title" | "updatedAt"; table: "Article" | "Media" };
    "23503": { constraint: "Article_authorId_fkey" | "Media_articleId_fkey"; table: "Article" | "Media" | "User" };
    "23505": { constraint: "Article_pkey" | "Media_key_key" | "Media_pkey"; table: "Article" | "Media" };
    "23514": { table: "Article" | "Media" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"Article\".id"> }, { readonly name: "title"; decode(value: string): string }, { readonly name: "text"; decode(value: string): string }, { readonly name: "authorId"; decode(value: string): Id<number, "public.\"User\".id"> }, { readonly name: "createdAt"; decode(value: string): string }, { readonly name: "updatedAt"; decode(value: string): string }] } }
}

/**
 * ```sql
 * UPDATE "Article"
 * SET text = :text, "updatedAt" = timezone('UTC', now())
 * WHERE id = :id AND "authorId" = :authorId
 * RETURNING id
 * ```
 */
export const updateArticleText = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "UPDATE \"Article\"\nSET text = :text, \"updatedAt\" = timezone('UTC', now())\nWHERE id = :id AND \"authorId\" = :authorId\nRETURNING id\n",
  params: ["text","id","authorId"],
  cardinality: "maybeOne",
  text: "UPDATE \"Article\"\nSET text = $1, \"updatedAt\" = timezone('UTC', now())\nWHERE id = $2 AND \"authorId\" = $3\nRETURNING id",
  order: ["text","id","authorId"],
  marks: [[28,30],[80,82],[100,102]],
  inputs: {"text":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"id":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false},"authorId":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false}},
  columns: [["id","int"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0] }),
  source: "src/queries/articles/update_article_text.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<updateArticleText.Params, updateArticleText.Row, "maybeOne", "postgres", updateArticleText.QueryError> & QueryColumns<updateArticleText.Row> & {
  readonly source: string;
  readonly "~standard": updateArticleText.StandardQuery;
};
export declare namespace updateArticleText {
  type Params = { text: string; id: Id<number, "public.\"Article\".id">; authorId: Id<number, "public.\"User\".id"> };
  type Row = { id: Id<number, "public.\"Article\".id"> };
  type QueryError = import("reylo").PostgresQueryError<{
    "23502": { column: "articleId" | "authorId" | "createdAt" | "id" | "key" | "mimeType" | "size" | "text" | "title" | "updatedAt"; table: "Article" | "Media" };
    "23503": { constraint: "Article_authorId_fkey" | "Media_articleId_fkey"; table: "Article" | "Media" | "User" };
    "23505": { constraint: "Article_pkey" | "Media_key_key" | "Media_pkey"; table: "Article" | "Media" };
    "23514": { table: "Article" | "Media" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"Article\".id"> }] } }
}

/**
 * ```sql
 * UPDATE "User"
 * SET "passwordHash" = :passwordHash, "updatedAt" = timezone('UTC', now())
 * WHERE id = :id
 * RETURNING id
 * ```
 */
export const updateUserPassword = /* @__PURE__ */ reylo.definePostgresQuery({
  sql: "UPDATE \"User\"\nSET \"passwordHash\" = :passwordHash, \"updatedAt\" = timezone('UTC', now())\nWHERE id = :id\nRETURNING id\n",
  params: ["passwordHash","id"],
  cardinality: "maybeOne",
  text: "UPDATE \"User\"\nSET \"passwordHash\" = $1, \"updatedAt\" = timezone('UTC', now())\nWHERE id = $2\nRETURNING id",
  order: ["passwordHash","id"],
  marks: [[35,37],[87,89]],
  inputs: {"passwordHash":{"type":{"kind":"string","code_points":[[1,1114111]],"label":"text"},"kind":"text","nullable":false},"id":{"type":{"kind":"integer","bits":32,"label":"int4"},"kind":"int","nullable":false}},
  columns: [["id","int"]],
  readers: { int: reylo.readNumber },
  row: (v) => ({ "id": v[0] }),
  source: "src/queries/users/update_user_password.sql",
  sqlcommenter: true,
  drivers: [reylo.pgDriver],
}) as Query<updateUserPassword.Params, updateUserPassword.Row, "maybeOne", "postgres", updateUserPassword.QueryError> & QueryColumns<updateUserPassword.Row> & {
  readonly source: string;
  readonly "~standard": updateUserPassword.StandardQuery;
};
export declare namespace updateUserPassword {
  type Params = { passwordHash: string; id: Id<number, "public.\"User\".id"> };
  type Row = { id: Id<number, "public.\"User\".id"> };
  type QueryError = import("reylo").PostgresQueryError<{
    "23001": { constraint: "Article_authorId_fkey" | "PasswordReset_userId_fkey" | "RefreshSession_userId_fkey"; table: "Article" | "PasswordReset" | "RefreshSession" | "User" };
    "23502": { column: "articleId" | "authorId" | "createdAt" | "email" | "expiresAt" | "id" | "key" | "mimeType" | "name" | "passwordHash" | "role" | "size" | "text" | "title" | "tokenHash" | "updatedAt" | "userId"; table: "Article" | "Media" | "PasswordReset" | "RefreshSession" | "User" };
    "23503": { constraint: "Article_authorId_fkey" | "Media_articleId_fkey" | "PasswordReset_userId_fkey" | "RefreshSession_userId_fkey"; table: "Article" | "Media" | "PasswordReset" | "RefreshSession" | "User" };
    "23505": { constraint: "Article_pkey" | "Media_key_key" | "Media_pkey" | "PasswordReset_pkey" | "PasswordReset_tokenHash_key" | "RefreshSession_pkey" | "RefreshSession_tokenHash_key" | "User_email_key" | "User_pkey"; table: "Article" | "Media" | "PasswordReset" | "RefreshSession" | "User" };
    "23514": { table: "Article" | "Media" | "PasswordReset" | "RefreshSession" | "User" };
  }>;
  interface StandardQuery { readonly query: { readonly columns: readonly [{ readonly name: "id"; decode(value: string): Id<number, "public.\"User\".id"> }] } }
}
