const express = require('express');
const router = express.Router();
const tracking = require('../db/tracking');

// Simple admin view — no auth needed for smoke-test phase, restrict by obscurity
router.get('/stats', async (req, res) => {
  try {
    const [stats, signups] = await Promise.all([
      tracking.getStats(),
      tracking.getRecentSignups(50),
    ]);

    const rows = signups.map(s => `
      <tr>
        <td>${escapeHtml(s.email)}</td>
        <td>${escapeHtml(s.name || '—')}</td>
        <td>${escapeHtml(s.zip || '—')}</td>
        <td>${new Date(s.signed_up_at).toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })}</td>
      </tr>`).join('');

    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Paw &amp; Stride — Demand Stats</title>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <header class="topbar">
    <span class="brand" style="color:var(--accent)">Paw &amp; Stride</span>
    <span style="margin-left:auto;color:var(--muted);font-size:.85rem">Admin</span>
  </header>
  <div class="container">
    <h1>Demand Smoke-Test Dashboard</h1>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:24px 0">
      <div class="card" style="text-align:center">
        <div style="font-size:3rem;font-weight:700;color:var(--accent)">${stats.views.toLocaleString()}</div>
        <div style="color:var(--muted);margin-top:4px">Total Page Views</div>
      </div>
      <div class="card" style="text-align:center">
        <div style="font-size:3rem;font-weight:700;color:var(--accent)">${stats.signups.toLocaleString()}</div>
        <div style="color:var(--muted);margin-top:4px">Email Signups</div>
      </div>
    </div>

    ${stats.views > 0 ? `
    <div class="card">
      <strong>Conversion Rate</strong>
      <div style="margin:12px 0;background:var(--line);border-radius:8px;overflow:hidden;height:20px">
        <div style="width:${Math.min(100, Math.round(stats.signups / stats.views * 100))}%;background:var(--accent);height:100%;transition:width .3s"></div>
      </div>
      <span style="color:var(--muted)">${stats.views > 0 ? Math.round(stats.signups / stats.views * 100) : 0}% of visitors signed up</span>
    </div>` : ''}

    <div class="card">
      <h2 style="margin-top:0">Recent Signups</h2>
      ${signups.length === 0
        ? '<p style="color:var(--muted)">No signups yet. Share the landing page!</p>'
        : `<table>
          <thead><tr>
            <th>Email</th><th>Name</th><th>ZIP</th><th>Signed Up (PT)</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>`}
    </div>

    <p style="text-align:center;margin-top:16px">
      <a href="/" class="btn secondary">← View Landing Page</a>
    </p>
  </div>
</body>
</html>`);
  } catch (err) {
    console.error('admin stats error:', err.message);
    res.status(500).send('<h1>Stats unavailable</h1><p>' + escapeHtml(err.message) + '</p>');
  }
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = router;
