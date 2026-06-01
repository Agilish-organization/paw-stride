const db = require('./index');

async function recordPageView() {
  await db.query(
    `INSERT INTO page_views (viewed_at) VALUES (NOW())`
  );
}

async function recordEmailSignup(email, name, zip) {
  const result = await db.query(
    `INSERT INTO email_signups (email, name, zip, signed_up_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [email, name || null, zip || null]
  );
  // Returns true if new signup, false if duplicate
  return result.rowCount > 0;
}

async function getStats() {
  const [views, signups] = await Promise.all([
    db.query(`SELECT COUNT(*) AS total FROM page_views`),
    db.query(`SELECT COUNT(*) AS total FROM email_signups`),
  ]);
  return {
    views: parseInt(views.rows[0].total, 10),
    signups: parseInt(signups.rows[0].total, 10),
  };
}

async function getRecentSignups(limit = 50) {
  const result = await db.query(
    `SELECT email, name, zip, signed_up_at
     FROM email_signups
     ORDER BY signed_up_at DESC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}

module.exports = { recordPageView, recordEmailSignup, getStats, getRecentSignups };
