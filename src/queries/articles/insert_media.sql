INSERT INTO "Media" ("key", "mimeType", size, "articleId", "createdAt")
SELECT m."key", m."mimeType", m.size, :articleId::int, timezone('UTC', now())
FROM jsonb_to_recordset(:media::jsonb('{
  "type": "array",
  "items": {
    "type": "object",
    "properties": {
      "key": { "type": "string" },
      "mimeType": { "type": "string" },
      "size": { "type": "integer" }
    },
    "required": ["key", "mimeType", "size"],
    "additionalProperties": false
  }
}')) AS m("key" text, "mimeType" text, size int)
RETURNING id, "key", "mimeType", size, "articleId", "createdAt"
