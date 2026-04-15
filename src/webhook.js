 const express = require('express');
const router = express.Router();
const axios = require('axios');

const sessions = new Map();

async function sendText(to, body) {
  await axios.post(
    `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body }
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      }
    }
  );
}

async function sendMenuButtons(to) {
  await axios.post(
    `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      to,
      type: "interactive",
      interactive: {
        type: "button",
        body: {
          text: "Hola 👋 Bienvenido a Audiomedica\n\n¿Cómo podemos ayudarte?"
        },
        action: {
          buttons: [
            {
              type: "reply",
              reply: {
                id: "agendar_cita",
                title: "Agendar cita"
              }
            },
            {
              type: "reply",
              reply: {
                id: "ver_horarios",
                title: "Ver horarios"
              }
            },
            {
              type: "reply",
              reply: {
                id: "hablar_asesor",
                title: "Hablar con asesor"
              }
            }
          ]
        }
      }
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json"
      }
    }
  );
}

router.post('/webhook', async (req, res) => {
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === verifyToken) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

router.post('/webhook', async (req, res) => {
  try {
    const message = req.body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message) return res.sendStatus(200);

    const from = message.from;

    if (!sessions.has(from)) {
      sessions.set(from, { step: 'menu', data: {} });
    }

    const session = sessions.get(from);

    let text = '';
    let buttonId = '';

    if (message.type === 'text') {
      text = (message.text?.body || '').trim().toLowerCase();
    }

    if (message.type === 'interactive') {
      buttonId = message.interactive?.button_reply?.id || '';
    }

    if (text === 'hola' || text === 'menu' || text === 'menú') {
      session.step = 'menu';
      session.data = {};
      await sendMenuButtons(from);
      return res.sendStatus(200);
    }

    if (session.step === 'menu') {
      if (buttonId === 'agendar_cita' || text === '1') {
        session.step = 'await_name';
        await sendText(from, 'Perfecto 👍\nPor favor indíqueme su nombre completo.');
        return res.sendStatus(200);
      }

      if (buttonId === 'ver_horarios' || text === '2') {
        await sendText(
          from,
          '🕒 Horarios de atención:\n\nLunes a Viernes: 9:00 am – 6:00 pm\nSábados: 9:00 am – 1:00 pm\nDomingos: Cerrado'
        );
        return res.sendStatus(200);
      }

      if (buttonId === 'hablar_asesor' || text === '3') {
        await sendText(
          from,
          'Te comunico con nuestra asesora 👩‍💼\n\nNombre: Recepción Audiomedica\nEn breve te responderá por este mismo chat 👍'
        );
        return res.sendStatus(200);
      }

      await sendMenuButtons(from);
      return res.sendStatus(200);
    }

    if (session.step === 'await_name' && message.type === 'text') {
      session.data.name = message.text.body.trim();
      session.step = 'await_reason';
      await sendText(from, 'Gracias. ¿Cuál es el motivo de la consulta?');
      return res.sendStatus(200);
    }

    if (session.step === 'await_reason' && message.type === 'text') {
      session.data.reason = message.text.body.trim();
      session.step = 'await_date';
      await sendText(from, '¿Qué día desea la cita?');
      return res.sendStatus(200);
    }

    if (session.step === 'await_date' && message.type === 'text') {
      session.data.date = message.text.body.trim();
      session.step = 'menu';

      await sendText(
        from,
        `✅ Gracias. Hemos registrado su solicitud.\n\nNombre: ${session.data.name}\nMotivo: ${session.data.reason}\nFecha deseada: ${session.data.date}\n\nEn breve confirmaremos su cita por este mismo chat.`
      );

      session.data = {};
      return res.sendStatus(200);
    }

    await sendMenuButtons(from);
    return res.sendStatus(200);
  } catch (error) {
    console.error('ERROR:', error.response?.data || error.message);
    return res.sendStatus(500);
  }
});

module.exports = router;