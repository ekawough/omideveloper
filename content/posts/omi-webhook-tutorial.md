---
title: "Your first Omi webhook: save every promise to a spreadsheet"
seoTitle: "Omi Webhook Tutorial With Working Code (Node.js)"
description: "Build a small Node.js server that takes each finished Omi conversation and appends its action items to a CSV file. Full code, payload and testing steps."
kind: Tutorial
date: 2026-12-24
updated: 2026-12-24
answer: "Omi sends a POST request to your URL when a conversation is finished. The user's ID is in the uid query parameter, and the summary and action items are in the structured field of the JSON body. Answer 200 quickly, then do your work. The server below is about 30 lines and has no dependencies."
faq:
  - q: What does Omi send to a webhook?
    a: "For a finished conversation, a JSON body with id, created_at, transcript_segments, structured and more. The structured field holds the title, overview, category, action_items and events."
  - q: Does the Omi webhook fire in real time?
    a: "There are separate triggers. The memory trigger fires after a conversation ends. The real-time transcript trigger sends segments while you're talking."
  - q: How do I test an Omi webhook?
    a: "Turn on Developer Mode, open a saved conversation, and use Developer Tools to trigger your webhook with that conversation's data."
sources:
  - ["Omi docs: integration apps", "https://docs.omi.me/doc/developer/apps/Integrations"]
  - ["Omi docs: submitting an app", "https://docs.omi.me/doc/developer/apps/Submitting"]
---

A prompt app keeps its results inside Omi. When you want them somewhere else, you need a webhook. We'll build the smallest useful one: every time you promise something out loud, it lands in a spreadsheet.

You need Node.js 20 or newer. There's nothing to install.

## The payload

When a conversation finishes, Omi sends a POST to your URL with the user's ID in the address, like `/webhook?uid=abc123`. The parts we care about look like this:

```json
{
  "id": "conv_1",
  "created_at": "2026-12-24T18:00:00+00:00",
  "structured": {
    "title": "Roof estimate",
    "overview": "Walked the roof with the homeowner.",
    "action_items": [
      { "description": "Send the estimate by Friday", "completed": false }
    ]
  }
}
```

There's more in the real thing, including the full transcript in `transcript_segments`.

## The server

Save this as `server.mjs`:

```js
import { createServer } from 'node:http';
import { appendFile } from 'node:fs/promises';

const USER = process.env.OMI_UID;
const cell = (value) => {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // keep spreadsheets from running it
  return `"${text.replaceAll('"', '""')}"`;
};

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method !== 'POST' || url.pathname !== '/webhook') return res.writeHead(404).end();
  if (!USER || url.searchParams.get('uid') !== USER) return res.writeHead(403).end();

  let conversation;
  try {
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 5_000_000) return res.writeHead(413).end();
    }
    conversation = JSON.parse(body);
  } catch {
    return res.writeHead(400).end();
  }
  res.writeHead(200).end('ok'); // answer first, then work

  const { title, action_items: items = [] } = conversation.structured ?? {};
  const rows = items.map((item) =>
    [conversation.created_at, title, item.description].map(cell).join(',') + '\n');
  if (rows.length) await appendFile('promises.csv', rows.join('')).catch(console.error);
}).listen(3000, () => console.log('Listening on port 3000'));
```

Start it with your own Omi user ID:

```bash
OMI_UID=abc123 node server.mjs
```

## Test it before Omi touches it

Save the payload above as `sample.json`, then run this in a second terminal:

```bash
curl -i -X POST "http://localhost:3000/webhook?uid=abc123" \
  -H "Content-Type: application/json" \
  --data @sample.json
```

You should get a `200`, and `promises.csv` should have one row.

## Connect it to Omi

1. Put the server somewhere with an HTTPS address. Omi requires HTTPS for apps you submit.
2. In the Omi app, open Settings and turn on **Developer Mode**.
3. In **Developer Settings**, paste your address into the **Memory Creation Webhook** field.
4. Open a saved conversation, tap the three-dot menu, then **Developer Tools**, and trigger the webhook with existing data.

## Three things that will bite you

**Slow answers.** For published apps, Omi asks for a reply in under five seconds. That's why the code answers first and writes the file after.

**The user ID isn't a password.** It's in the address, so it can end up in logs. It's fine for a toy on your own machine. Before other people's conversations go through your server, put a long random secret in the path too.

**Files disappear.** Many hosts wipe the disk each time you deploy. Move to a database before you depend on it.

## Where to go next

Swap `appendFile` for a call to your CRM and you have a sales tool. Or use the real-time trigger, which sends segments while you're still talking. Our [Tesla Connect code](https://github.com/ekawough/omi-connect-tesla) is a public example of an app that listens for a command.
