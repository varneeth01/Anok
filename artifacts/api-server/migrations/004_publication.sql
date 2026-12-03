BEGIN;
CREATE TABLE IF NOT EXISTS esports_translations (
 entity_type text NOT NULL CHECK(entity_type IN ('tournament','team','player','venue')),
 entity_id bigint NOT NULL,
 locale text NOT NULL CHECK(locale IN ('en-IN','en-US','en-GB','hi-IN','es-419','es-ES','pt-BR','ko-KR','ja-JP','zh-CN','ru-RU','ar-SA','id-ID','vi-VN','de-DE','fr-FR')),
 title text NOT NULL CHECK(length(trim(title)) BETWEEN 2 AND 200),
 description text NOT NULL CHECK(length(trim(description)) BETWEEN 20 AND 2000),
 state text NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','published','withdrawn')),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(entity_type,entity_id,locale)
);
CREATE TABLE IF NOT EXISTS esports_publication_audit (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 entity_type text NOT NULL,
 entity_id bigint NOT NULL,
 action text NOT NULL,
 actor text NOT NULL,
 occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS esports_index_queue (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 entity_type text NOT NULL CHECK(entity_type='tournament'),
 entity_id bigint NOT NULL REFERENCES esports_tournaments(id),
 created_at timestamptz NOT NULL DEFAULT now(),
 available_at timestamptz NOT NULL DEFAULT now(),
 attempts integer NOT NULL DEFAULT 0,
 claimed_until timestamptz,
 claim_token text,
 delivered_at timestamptz,
 last_error text
);
CREATE INDEX IF NOT EXISTS esports_index_queue_pending ON esports_index_queue(available_at,id) WHERE delivered_at IS NULL;
COMMIT;
