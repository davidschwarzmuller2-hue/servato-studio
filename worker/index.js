/* Servato Studio auf Cloudflare (seit 01.12.2026, vorher Netlify).
   Die Seite selbst sind statische Dateien (assets). Dieses Skript läuft nur für
   /api/kontakt: Es prüft die Anfrage aus dem Kontaktformular und schickt sie per
   Cloudflare Email Routing an das Servato-Postfach. Gespeichert wird nichts. */
import { EmailMessage } from 'cloudflare:email';

const ABSENDER = 'formular@servatostudio.de';
const EMPFAENGER = 'servatostudio@gmail.com';

const FELDER = [
  ['name', 'Name', 120],
  ['betrieb', 'Betrieb', 160],
  ['email', 'E-Mail', 200],
  ['rueckweg', 'Rückweg', 20],
  ['telefon', 'Telefon', 60],
  ['erreichbar', 'Erreichbar', 200],
  ['paket', 'Paket / Check', 300],
  ['nachricht', 'Nachricht', 5000],
];

function b64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

/* Kopfzeilen mit Umlauten nach RFC 2047 kodieren. */
function kopf(text) {
  return /^[\x20-\x7e]*$/.test(text) ? text : '=?UTF-8?B?' + b64(text) + '?=';
}

function zeilen76(s) {
  return s.replace(/.{1,76}/g, '$&\r\n');
}

function antwort(request, ok, status) {
  const willHtml = (request.headers.get('Accept') || '').includes('text/html');
  if (willHtml) {
    /* Ohne JavaScript schickt der Browser das Formular normal ab. */
    const ziel = ok ? '/danke' : '/kontakt';
    return Response.redirect(new URL(ziel, request.url).toString(), 303);
  }
  return new Response(JSON.stringify({ ok }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function kontakt(request, env) {
  if (request.method !== 'POST') {
    return new Response('Nur POST', { status: 405, headers: { Allow: 'POST' } });
  }
  const typ = request.headers.get('Content-Type') || '';
  if (!typ.includes('application/x-www-form-urlencoded') && !typ.includes('multipart/form-data')) {
    return antwort(request, false, 415);
  }
  const daten = await request.formData();
  const wert = k => String(daten.get(k) || '').trim();

  /* Spam-Schutzfeld: Menschen sehen es nicht. Ist es gefüllt, tun wir so, als
     sei alles angekommen, schicken aber nichts. */
  if (wert('bot-field')) return antwort(request, true, 200);

  const name = wert('name');
  const email = wert('email');
  const anruf = wert('rueckweg') !== 'E-Mail';
  const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!name || !mailOk || wert('datenschutz') !== 'gelesen' || (anruf && !wert('telefon'))) {
    return antwort(request, false, 400);
  }
  for (const [k, , max] of FELDER) {
    if (wert(k).length > max) return antwort(request, false, 400);
  }

  const text =
    'Neue Anfrage über servatostudio.de/kontakt\r\n\r\n' +
    FELDER.filter(([k]) => wert(k))
      .map(([k, label]) => label + ': ' + wert(k).replace(/\r?\n/g, '\r\n  '))
      .join('\r\n') +
    '\r\n\r\nDatenschutzhinweis zur Kenntnis genommen: ja\r\n' +
    'Eingang: ' + new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' }) + '\r\n';

  const betreff = 'Neue Anfrage: ' + name + (wert('betrieb') ? ' (' + wert('betrieb') + ')' : '');
  const id = '<' + crypto.randomUUID() + '@servatostudio.de>';
  const mime = [
    'From: ' + kopf('Servato Kontaktformular') + ' <' + ABSENDER + '>',
    'To: <' + EMPFAENGER + '>',
    'Reply-To: <' + email.replace(/[<>\r\n]/g, '') + '>',
    'Subject: ' + kopf(betreff.replace(/[\r\n]/g, ' ').slice(0, 150)),
    'Message-ID: ' + id,
    'Date: ' + new Date().toUTCString(),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    zeilen76(b64(text)),
  ].join('\r\n');

  try {
    await env.KONTAKT.send(new EmailMessage(ABSENDER, EMPFAENGER, mime));
  } catch (e) {
    console.error('Senden fehlgeschlagen:', e && e.message);
    return antwort(request, false, 502);
  }
  return antwort(request, true, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/kontakt') return kontakt(request, env);
    return env.ASSETS.fetch(request);
  },
};
