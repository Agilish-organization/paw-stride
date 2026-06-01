require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/', require('./routes/landing'));
app.use('/admin', require('./routes/admin'));

// Start only when not in test mode
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Paw & Stride listening on port ${PORT}`);
  });
}

module.exports = app;
