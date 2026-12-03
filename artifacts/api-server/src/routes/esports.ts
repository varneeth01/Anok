import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/tournaments", async (req, res) => {
  const game = typeof req.query.game === "string" ? req.query.game : "";
  const state = typeof req.query.state === "string" ? req.query.state : "";
  if ((game && !/^[a-z0-9-]{1,80}$/.test(game)) || (state && !/^[a-z0-9-]{1,80}$/.test(state))) {
    res.status(400).json({ error: "Invalid filter" });
    return;
  }
  if (!process.env.DATABASE_URL) {
    res.status(503).json({ error: "Tournament listings are not configured yet" });
    return;
  }
  try {
    const { pool } = await import("@workspace/db");
    const result = await pool.query(
      `SELECT t.slug, t.name, g.name AS game, t.game_id AS "gameId", l.name AS state,
              t.city, t.format, t.starts_at AS "startsAt", t.ends_at AS "endsAt",
              t.registration_url AS "registrationUrl", t.source_url AS "sourceUrl"
       FROM esports_tournaments t JOIN esports_games g ON g.id = t.game_id
       LEFT JOIN esports_locations l ON l.id = t.state_id
       WHERE t.status = 'published' AND t.verified_at IS NOT NULL AND t.starts_at >= now()
         AND ($1 = '' OR t.game_id = $1) AND ($2 = '' OR t.state_id = $2)
       ORDER BY t.starts_at ASC, t.id ASC LIMIT 100`,
      [game, state],
    );
    res.set("Cache-Control", "public, max-age=30, s-maxage=60");
    res.json({ tournaments: result.rows });
  } catch (error) {
    req.log.error({ err: error }, "Could not load tournaments");
    res.status(503).json({ error: "Tournament listings are temporarily unavailable" });
  }
});
export default router;
