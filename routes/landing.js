const express = require('express');
const router = express.Router();
const tracking = require('../db/tracking');

// Render the landing page and count the view
router.get('/', async (req, res) => {
  try {
    await tracking.recordPageView();
  } catch (err) {
    // Don't crash the page if tracking fails — best-effort
    console.error('view tracking error:', err.message);
  }

  const msg = req.query.msg || '';
  res.send(buildLandingPage(msg));
});

// Handle email signup form submission (PRG pattern)
router.post('/signup', async (req, res) => {
  const { email, name, zip } = req.body;

  if (!email || !email.includes('@')) {
    return res.redirect(303, '/?msg=' + encodeURIComponent('Please enter a valid email address.'));
  }

  try {
    const isNew = await tracking.recordEmailSignup(email.trim().toLowerCase(), name, zip);
    const msg = isNew
      ? "You're on the list! We'll reach out when we launch in San Diego."
      : 'You already signed up — we have you on the list!';
    return res.redirect(303, '/?msg=' + encodeURIComponent(msg));
  } catch (err) {
    console.error('signup error:', err.message);
    return res.redirect(303, '/?msg=' + encodeURIComponent('Something went wrong — please try again.'));
  }
});

function buildLandingPage(msg) {
  const banner = msg
    ? `<div class="banner">${escapeHtml(msg)}</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Paw &amp; Stride — Premium Dog Walking in San Diego</title>
  <link rel="stylesheet" href="/styles.css">
  <style>
    .hero{text-align:center;padding:60px 20px 40px;background:linear-gradient(135deg,#f0f4ff 0%,#e8f5e9 100%);border-radius:var(--radius);margin-bottom:24px}
    .hero h1{font-size:clamp(2rem,5vw,3rem);margin:0 0 12px}
    .hero p{font-size:1.15rem;color:var(--muted);max-width:540px;margin:0 auto 28px}
    .paw{font-size:3rem;margin-bottom:8px}
    .features{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:24px 0}
    .feature-card{text-align:center;padding:24px 16px}
    .feature-card .icon{font-size:2.2rem;margin-bottom:10px}
    .feature-card h3{margin:0 0 8px;font-size:1rem}
    .feature-card p{color:var(--muted);font-size:.9rem;margin:0}
    .signup-form{max-width:480px;margin:0 auto}
    .form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    @media(max-width:480px){.form-row{grid-template-columns:1fr}}
    .submit-btn{width:100%;margin-top:16px;justify-content:center;font-size:1.05rem;padding:14px}
    .trust{text-align:center;color:var(--muted);font-size:.85rem;margin-top:8px}
  </style>
</head>
<body>
  <header class="topbar">
    <span class="brand" style="color:var(--accent)">Paw &amp; Stride</span>
  </header>

  <div class="container">
    ${banner}

    <div class="hero">
      <div class="paw">🐾</div>
      <h1>San Diego's Premium Dog Walking Service</h1>
      <p>Reliable, insured, and GPS-tracked walks for your pup — so you can focus on your day worry-free.</p>
      <a href="#signup" class="btn">Join the Waitlist &darr;</a>
    </div>

    <div class="features">
      <div class="card feature-card">
        <div class="icon">📍</div>
        <h3>GPS-Tracked Walks</h3>
        <p>Real-time location updates so you always know where your dog is.</p>
      </div>
      <div class="card feature-card">
        <div class="icon">🛡️</div>
        <h3>Fully Insured</h3>
        <p>Every walker is background-checked and covered by our liability insurance.</p>
      </div>
      <div class="card feature-card">
        <div class="icon">📸</div>
        <h3>Post-Walk Report</h3>
        <p>Photos and notes after every walk delivered right to your phone.</p>
      </div>
      <div class="card feature-card">
        <div class="icon">🗓️</div>
        <h3>Flexible Scheduling</h3>
        <p>Book same-day or plan weeks ahead — we fit your schedule.</p>
      </div>
    </div>

    <div class="card" id="signup">
      <h2 style="margin-top:0">Get Early Access</h2>
      <p style="color:var(--muted)">We're launching in San Diego soon. Join the waitlist and be the first to book — early members get a free first walk.</p>
      <form class="signup-form" action="/signup" method="POST">
        <div class="form-row">
          <div>
            <label for="name">Your Name</label>
            <input type="text" id="name" name="name" placeholder="Alex">
          </div>
          <div>
            <label for="zip">ZIP Code</label>
            <input type="text" id="zip" name="zip" placeholder="92037" maxlength="10">
          </div>
        </div>
        <label for="email">Email Address <span style="color:red">*</span></label>
        <input type="email" id="email" name="email" placeholder="you@example.com" required>
        <button type="submit" class="btn submit-btn">🐶 Join the Waitlist</button>
      </form>
      <p class="trust">No spam. One email when we launch. Unsubscribe anytime.</p>
    </div>

    <p style="text-align:center;color:var(--muted);font-size:.85rem;margin-top:32px">
      &copy; 2024 Paw &amp; Stride &bull; San Diego, CA &bull;
      <a href="mailto:paw-stride@agilishai.com">paw-stride@agilishai.com</a>
    </p>
  </div>
</body>
</html>`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = router;
