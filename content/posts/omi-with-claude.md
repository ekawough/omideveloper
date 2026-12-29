---
title: "How to use Omi with Claude"
seoTitle: "How to Connect Omi to Claude (2026 Guide)"
description: "Connect Omi to Claude in a few minutes, then ask about anything you've said out loud. The exact steps, questions worth asking, and fixes."
kind: Tutorial
date: 2026-12-24
updated: 2026-12-24
answer: "In Claude, open Customize, then Connectors, then Add custom connector. Name it Omi Memory and use the address https://api.omi.me/v1/mcp. Click Add, then Connect, and approve Omi's sign-in page. After that, Claude can search your Omi conversations and answer from them."
faq:
  - q: Does Omi work with Claude?
    a: "Yes. Omi runs an official connection that Claude can use to search your conversations, memories and to-dos. You sign in with your Omi account and approve it."
  - q: Do I need an API key to connect Omi to Claude?
    a: "Not for the Claude app. You sign in and approve access in your browser. Claude Code in a terminal uses an Omi key instead."
  - q: Can Claude change or delete my Omi conversations?
    a: "Not by default. Omi says the sign-in gives read access, and that write access is never included unless you ask for it."
  - q: Do I need the Omi pendant for this?
    a: "No. Claude reads what's in your Omi account, and the free Omi app can record with your phone."
sources:
  - ["Omi docs: connect an AI assistant", "https://docs.omi.me/doc/developer/mcp/setup"]
  - ["Omi docs: what the connection can do", "https://docs.omi.me/doc/developer/mcp/introduction"]
  - ["Omi docs: troubleshooting", "https://docs.omi.me/doc/developer/mcp/troubleshooting"]
---

Omi hears the conversation. Claude helps you do something with it. Once they're connected, you can ask "what did I promise the Hendersons?" and get an answer from what was actually said.

## Connect them

You need an Omi account with at least one conversation in it, and Claude open in a browser or on your desktop.

1. In Claude, open **Customize**, then **Connectors**.
2. Choose **Add custom connector**.
3. For the name, type `Omi Memory`.
4. For the server address, paste `https://api.omi.me/v1/mcp`.
5. If it asks for a client ID under advanced settings, type `omi-claude-prod`. Leave the secret blank.
6. Click **Add**, then **Connect**.
7. Sign in to Omi, check that it's the right account, and approve.

On a Mac there's a shorter way. In the Omi app, find **Use omi memory anywhere**, pick **Claude / Claude Code**, then **Claude (cloud)**. It opens the same steps for you.

If you don't see Connectors, your Claude plan or your company's settings may not allow it.

## Check that it worked

Start a new chat and ask:

```text
Use Omi. What were my last three conversations about?
```

Claude should name real ones. If it answers in general terms, say "search my Omi conversations" and try again.

## Questions worth asking

Ask for one thing, and say which conversation you mean. These are good places to start:

```text
Use Omi. What did I promise people this week? List who, what and by when.
Say "no date given" when there wasn't one.
```

```text
Use Omi. Find yesterday's meeting about the roof.
Draft a short follow-up email with what we agreed. Don't add anything we didn't say.
```

```text
Use Omi. Look at my last five sales meetings.
Which objection came up most? Quote the words people used.
```

The second line in each one matters. It keeps Claude to what was said.

## Which job goes to which tool

Use an [Omi app](/apps) for the notes you want after every conversation. It runs by itself, and it's the same format each time.

Use Claude when you have a question that covers many conversations, or when you want something written, like an email or a proposal.

## Before you connect a work account

Connecting them lets Claude read what Omi recorded. That includes what other people said. If you handle client matters or health information, ask whoever is responsible first.

You can disconnect at any time from the same Connectors page.

## If something goes wrong

- **The sign-in page won't open.** Check the address character by character. It should be exactly `https://api.omi.me/v1/mcp`.
- **It's connected but empty.** You may have signed in to a different Omi account than the one your pendant uses.
- **Some conversations are locked.** Claude connects on any Omi plan, but Omi locks some conversations on the free one.
- **It says you've hit a limit.** Wait a minute, then ask again.

Using Claude Code? Omi's setup page gives a one-line command that uses a key from your Omi account.
