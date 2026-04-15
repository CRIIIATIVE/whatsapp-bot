const express = require('express');
const dotenv = require('dotenv');
const webhookRouter = require('./webhook');

dotenv.config();

const app = express();
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'whatsapp-clinic-bot',
    clinic: process.env.CLINIC_NAME || 'Clinica'
  });
});

// 👇 ESTE ES EL IMPORTANTE
app.use('/webhook', webhookRouter);

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});