CREATE TABLE "AiAttempt" (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL,
  at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  "retryAt" TIMESTAMPTZ
);
CREATE INDEX "AiAttempt_at_idx" ON "AiAttempt"(at);
CREATE INDEX "Ball_ai_seq_idx" ON "Ball"(ai,seq);

-- Keep the lock and the reservation in one round trip, even on a pooled connection.
CREATE FUNCTION reserve_gemini(p_kind text, p_limit integer, p_partial boolean)
RETURNS integer LANGUAGE plpgsql AS $$
DECLARE
  stamp timestamptz;
  attempt integer;
BEGIN
  PERFORM pg_advisory_xact_lock(79812743);
  stamp := clock_timestamp();
  IF EXISTS (
    SELECT 1 FROM "AiAttempt" WHERE at > stamp - interval '26 hours'
    HAVING count(*) FILTER (WHERE at > stamp - interval '61 seconds') >= 14
      OR count(*) FILTER (WHERE kind = p_kind AND at >=
        (date_trunc('day',stamp AT TIME ZONE 'America/Los_Angeles')
          AT TIME ZONE 'America/Los_Angeles')) >= p_limit
      OR bool_or("retryAt" > stamp OR (kind = 'commentary' AND p_kind = 'commentary'
        AND at > stamp - CASE WHEN p_partial THEN interval '300 seconds'
                              ELSE interval '100 seconds' END))
  ) THEN RETURN NULL; END IF;
  INSERT INTO "AiAttempt" (kind, at) VALUES (p_kind, stamp) RETURNING id INTO attempt;
  RETURN attempt;
END;
$$;
