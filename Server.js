// Server.js
require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const eventsRouter  = require('./routes/eventsRouter');
const ticketsRouter = require('./routes/ticketsRouter');
const userRouter    = require('./routes/UserRouter');

const app  = express();
const PORT = process.env.PORT || 3000;

/* middleware */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc : ["'self'", "https://unpkg.com", "'unsafe-inline'"],
        /* allow inline event attributes like onclick */
        scriptSrcAttr : ["'self'", "'unsafe-inline'"],
        styleSrc  : ["'self'", "https://unpkg.com"],
        imgSrc    : [
          "'self'",
          "data:",
          "https://*.tile.openstreetmap.org",
          "https://unpkg.com"
        ]
      }
    }
  })
);
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

/* routes */
app.use('/users',   userRouter);
app.use('/events',  eventsRouter);
app.use('/tickets', ticketsRouter);

/* static files */
app.use(express.static('public'));

/* misc */
app.get('/', (_, res) => res.send('EventEase API running'));
app.get('/favicon.ico', (_, res) => res.status(204).end());

/* error handling */
app.use((_, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

/* start */
app.listen(PORT, () =>
  console.log(`Server listening on http://localhost:${PORT}`)
);
