// status: 'prompt' = visitors copy the prompt and run it in their own Omi app today.
//         Once one has a `store` link, its pages lead with an install button and explain the CRM connection.
//         'testing' = runs on our own server and isn't public yet. Set `store` when it is.
export const apps = [
  {
    slug: 'showing-notes', short: 'Real Estate Agents',
    meta: 'A free Omi app for real estate agents. Turns a house showing into the buyer’s likes, concerns, budget and next steps. Copy the prompt.',
    guide: ['ai-notes-for-real-estate-showings', 'Read how to use it on a showing'],
    name: 'Showing Notes', status: 'prompt', tone: 'mint', who: 'Real estate agents',
    store: '', // Paste the Omi app store link here once the app is public.
    crm: 'The notes go to your CRM on their own.',
    line: 'Walk the house and talk. Get the buyer\u2019s reactions, deal breakers and next steps in order.',
    intro: 'Showing Notes is a prompt for the Omi app that turns a house showing into organized buyer notes. You talk with your buyer like you normally would. When the conversation ends, Omi pulls out what they liked, what worried them, what they said about price, and what you owe them next.',
    said: ['The kitchen is great, but that freeway noise would drive me crazy.', 'We could go to six fifty if the roof is newer.', 'Can you find out when the roof was done? And let\u2019s come back Saturday.'],
    got: [['Liked', 'The kitchen'], ['Concern', 'Freeway noise'], ['Budget', 'Up to $650,000 if the roof is newer'], ['Next', 'Find the roof date. Second visit Saturday.']],
    prompt: `You turn a real estate showing into notes for the buyer's agent.

After the conversation, write a short report with these sections:

Property: address or description, asking price, and features that came up.
Liked: what the buyer reacted well to, in their own words where you can.
Concerns: objections, worries and anything they disliked.
Deal breakers: anything that would stop them from making an offer.
Price and financing: any budget, offer, pre-approval or monthly payment comment.
Open questions: what the buyer asked that nobody answered.
Next steps: who does what, and by when.
Interest level: hot, warm or cold, with one line on why.

Rules:
Use only what was said. Never guess an address, a price or a name.
Leave out any section that did not come up.
Keep each point to one line.`,
    tips: ['Say the address out loud when you walk in. It labels the note.', 'Repeat a number back to the buyer. It helps you, and it helps the transcript.', 'Read the notes before you send anything to a client.'],
  },
  {
    slug: 'sales-signal', short: 'Sales Reps',
    meta: 'A free Omi app for sales reps. Pulls the decision maker, objections, promises and follow-up points out of a sales meeting. Copy the prompt.',
    name: 'Sales Signal', status: 'prompt', tone: 'gold', who: 'Sales reps',
    store: '', // Paste the Omi app store link here once the app is public.
    crm: 'The notes go to your CRM on their own.',
    line: 'Finish the meeting and see the objections, the real decision maker and the follow-up you promised.',
    intro: 'Sales Signal is a prompt for the Omi app that debriefs a sales conversation. It lists who decides, what they need, what they pushed back on and what you promised, then drafts the points for your follow-up.',
    said: ['It looks good, but my partner signs off on anything over five grand.', 'We tried something like this last year and nobody used it.', 'Send me the numbers and let\u2019s talk Thursday.'],
    got: [['Decides', 'Their partner, above $5,000'], ['Objection', 'Last tool went unused'], ['Promised', 'Send the numbers'], ['Next', 'Call on Thursday']],
    prompt: `You debrief a sales conversation for the person who ran it.

After the conversation, write:

Need: the problem they want solved, and any number they attached to it.
Who decides: the person who controls the money, and whether we have met them.
How they decide: criteria, steps and timeline.
Objections: each one in their words, how it was answered, or "still open".
Competitors: anyone mentioned, and what they thought of them.
Risks: anything that could stall this deal.
Promises: what each side said they would do, and by when.
Follow-up points: what to include in the follow-up email, in order.
Deal health: hot, warm or cold, with one line on why.

Rules:
Use only what was said. If nobody named a decision maker, say so.
Do not soften objections.
Leave out any section that did not come up.`,
    tips: ['Ask "who else needs to see this?" on every call. The answer fills in the most useful line.', 'Say the next step out loud before you leave, with a day attached.', 'Omi does not record calls inside your phone app. Use speakerphone near the pendant, and tell the other person.'],
  },
  {
    slug: 'field-report', short: 'Service Techs',
    meta: 'A free Omi app for HVAC, plumbing and repair techs. Talk through the job and get a written service report. Copy the prompt.',
    name: 'Field Report', status: 'prompt', tone: 'night', who: 'HVAC, plumbing, electrical and repair techs',
    store: '', // Paste the Omi app store link here once the app is public.
    crm: 'The report goes to your CRM on its own.',
    line: 'Talk through the job. Get the diagnosis, parts, labor and recommendations as a service report.',
    intro: 'Field Report is a prompt for the Omi app that turns a service call into a written report. Say what you see and what you did while you work. After the job you have the problem, the fix, the parts, the time and what you recommend next.',
    said: ['Capacitor\u2019s swollen, that\u2019s why the fan won\u2019t start.', 'Swapped in a new 45 over 5, and it\u2019s running.', 'Coil\u2019s dirty. I\u2019d clean that before summer.'],
    got: [['Problem', 'Condenser fan would not start'], ['Cause', 'Failed capacitor'], ['Fixed', 'Replaced with a 45/5 capacitor'], ['Recommend', 'Clean the coil before summer']],
    prompt: `You write a service report from a technician's job conversation.

After the conversation, write:

Job: customer, location and equipment, with make, model and serial if said.
Problem: what the customer reported.
Cause: what the technician found.
Work done: each step, with any reading or measurement.
Parts: name, part number if said, and quantity.
Time: labor and travel, if said.
Recommended: repairs or maintenance to do later, and any safety concern first.
Follow-up: return visit, parts on order, or approval needed.

Rules:
Use only what was said. Never invent a part number, reading or price.
Mark anything unclear with "check this".
Keep it plain enough for the customer to read.`,
    tips: ['Read model and serial numbers slowly, one group at a time.', 'Say "recommend" before anything you want in the recommendations.', 'Loud equipment hurts the transcript. Step away before you sum up.'],
  },
  {
    slug: 'deposition-digest', short: 'Attorneys',
    meta: 'A free Omi app for attorneys and paralegals. Turns a deposition debrief into admissions, contradictions, exhibits and follow-up.',
    name: 'Deposition Digest', status: 'prompt', tone: 'pale', who: 'Attorneys and paralegals',
    store: '', // Paste the Omi app store link here once the app is public.
    crm: 'Nothing goes to your CRM until you tap Save.',
    line: 'Turn your debrief into admissions, contradictions, exhibits and follow-up work.',
    intro: 'Deposition Digest is a prompt for the Omi app that organizes a deposition debrief. It pulls out admissions, contradictions, exhibits and follow-up tasks. It is a working aid. It is not a certified transcript, and it does not replace the court reporter.',
    said: ['He admitted he saw the email on March 3.', 'That doesn\u2019t match the interrogatory answer.', 'We need the server logs. Exhibit 14 is the thread.'],
    got: [['Admission', 'Saw the email on March 3'], ['Conflict', 'Interrogatory answer says otherwise'], ['Exhibit', '14, the email thread'], ['Next', 'Request the server logs']],
    prompt: `You organize a legal team's debrief about a deposition.

After the conversation, write:

Admissions: each concession, and who made it.
Key facts claimed: the statement and the speaker.
Contradictions: what conflicts, and with which earlier statement or document.
Exhibits: number, description and why it matters.
Objections: what was objected to, and the basis given.
Timeline: dated events in order.
Follow-up: witnesses, documents, research and deadlines.

Rules:
Use only what was said. Never fill in a date, number or citation.
Write "unclear" where the audio leaves doubt.
Do not give legal advice or predict an outcome.`,
    tips: ['Use it for your own debrief after the deposition, not in the room, unless everyone has agreed to recording.', 'Check your confidentiality duties and client agreements before sending privileged talk to any cloud service.', 'Compare every quote with the official transcript.'],
  },
  {
    slug: 'tesla-connect', short: 'Tesla Owners',
    meta: 'Tesla Connect is an Omi app for Tesla owners. Say a command out loud to unlock, warm up or charge your car. In testing now.',
    name: 'Tesla Connect', status: 'testing', tone: 'night', who: 'Tesla owners',
    store: '', // Paste the Omi app store link here once the app is public. The pages switch from "in testing" to an install button.
    line: 'Say “Tesla, unlock my car.” Omi hears you and the app passes it to your car.',
    intro: 'Tell your Tesla what to do and leave your phone in your pocket. You say “Tesla” and a command, Omi hears it, and Tesla Connect sends it to your car.',
    testing: 'We rebuilt it in December 2026 and we’re testing it now. It isn’t in the Omi app store yet, so you can’t install it today.',
    said: ['Tesla, unlock my car.', 'Tesla, set it to 72.', 'Tesla, charge to 80 percent.'],
    got: [['Doors', 'Your car is unlocked'], ['Climate', 'Climate is set to 72 degrees'], ['Charging', 'Your charge limit is 80 percent']],
    commands: [
      ['Doors and trunks', 'Lock, unlock, open the trunk, pop the frunk'],
      ['Climate', 'Warm up the car, set it to 72, defrost, turn on my seat heater'],
      ['Charging', 'Start or stop charging, charge to 80 percent, open the charge port'],
      ['Windows and Sentry', 'Vent or close the windows, turn Sentry Mode on or off'],
      ['Find it', 'Honk, flash the lights'],
      ['Check on it', 'How much battery do I have?'],
    ],
    setup: ['Install Tesla Connect in the Omi app and open it.', 'Agree to the privacy policy.', 'Choose strict or quick unlock.', 'Sign in on Tesla’s own site and choose what to allow.', 'Approve the app’s key for your car.', 'Say “Tesla” and a command.'],
    faq: [
      { q: 'Can someone else unlock my car by talking near me?', a: 'You choose at setup. On the strict setting, the car opens only when Omi is sure it’s you, which takes about 5 seconds of talking. Quick unlock works right away, but someone near your Omi, or a TV, could unlock your car or open its trunk, frunk or windows. Either way, starting the car needs your voice. Voice matching can be fooled, so don’t treat it as a lock.' },
      { q: 'Do you see my Tesla password?', a: 'No. You sign in on Tesla’s site. Tesla gives the app a pass that you can take back in your Tesla account, and we store it encrypted.' },
      { q: 'Do you keep what I say?', a: 'No. The app saves which command ran, not your words. You can delete your data from the app’s settings. We then keep only the record of what you agreed to.' },
      { q: 'What if the car is asleep?', a: 'The app wakes it first. Tesla says that takes 10 to 60 seconds. An awake car skips that wait.' },
      { q: 'Is this made by Tesla?', a: 'No. Tesla Connect is an independent app. Tesla doesn’t make it or endorse it.' },
    ],
  },
];
