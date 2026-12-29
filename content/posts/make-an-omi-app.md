---
title: "Make your own Omi app in ten minutes, without code"
seoTitle: "How to Make an Omi App Without Code (2026)"
description: "Write a prompt, set it to private, and Omi runs it after every conversation. The exact steps, a prompt you can copy, and how to test it."
kind: Tutorial
date: 2026-12-24
updated: 2026-12-24
answer: "Open the Omi app, go to Explore, and tap Create an App. Give it a memory prompt that says what to pull out of a conversation, set it to private, then install it. Omi runs the prompt after each conversation. You don't need code or a server."
faq:
  - q: Can you make an Omi app without coding?
    a: "Yes. A prompt app is just instructions. You write them in the Omi app, and there's no server to run."
  - q: What's the difference between a chat prompt and a memory prompt?
    a: "A chat prompt changes how Omi talks to you. A memory prompt runs on each finished conversation and pulls out what you asked for."
  - q: Do I have to publish my app?
    a: "No. Keep it private and it's yours. To share it, change it to public and submit it. Omi reviews public apps first."
sources:
  - ["Omi docs: prompt-based apps", "https://docs.omi.me/doc/developer/apps/PromptBased"]
  - ["Omi docs: introduction to apps", "https://docs.omi.me/doc/developer/apps/Introduction"]
  - ["Omi docs: submitting an app", "https://docs.omi.me/doc/developer/apps/Submitting"]
---

An Omi app can be one good paragraph of instructions. That's the whole thing. If you can tell a new assistant what to write down, you can make one.

## What you need

The Omi app on your phone, and one conversation already in it. You can use a pendant, or record with your phone.

## 1. Create the app

Open the Omi app and go to **Explore**, then **Create an App**. If you don't see Explore, Omi's docs say to go to Settings and choose Connect Device first.

Give it a name under 30 characters, add an icon, and set it to **private**.

## 2. Write a memory prompt

Omi has two kinds of prompt. A chat prompt changes how Omi talks. A memory prompt runs on every finished conversation. You want the second one.

Here's a short one that works for almost any meeting:

```text
After the conversation, write:

Decided: what was agreed, one line each.
Promised: who said they would do what, and by when.
Open: questions nobody answered.

Rules:
Use only what was said.
Write "no date given" when a promise has no deadline.
Leave out any section that did not come up.
```

## 3. Test it on an old conversation

You don't have to go have a meeting to test it.

1. Go to Settings and turn on **Developer Mode**.
2. Open any conversation you've already recorded.
3. Tap the three-dot menu, then **Developer Tools**.
4. Run your prompt.

Read what comes back. Change the prompt. Run it again.

## 4. Install it

Install and enable your private app. From now on it runs when a conversation ends.

## What makes a prompt good

**Name the sections.** "Summarize this" gives you mush. "Decided, Promised, Open" gives you a page you can use.

**Tell it what to do when something's missing.** If you don't, it fills the gap with a guess. "Write *no date given*" fixes that.

**Say "use only what was said."** Put it in every prompt you write.

**Keep each point to one line.** You'll read it on a phone in a parking lot.

## Copy one that's done

We have prompts for [house showings](/apps/showing-notes), [sales meetings](/apps/sales-signal), [service calls](/apps/field-report) and [depositions](/apps/deposition-digest). They're free. Change the sections to match how you work.

Want your app to send data somewhere else? That takes a little code. [Start with a webhook](/blog/omi-webhook-tutorial).
