# 👁️ Uyanık: Is this message a scam?

**Uyanık** (Turkish for "alert, street-smart") helps people check a suspicious SMS, e-mail or WhatsApp message before they tap a link, pay or share a code. Paste the message and Uyanık explains the scam signs in plain **Turkish or English**, with clear next steps.

Built for **SafeSpace Hacks 2026**.

## Why
In Turkey, fake delivery SMS ("your package is waiting, pay the fee"), fake bank or e-Devlet messages, "Mom, this is my new number, I need money" messages and fake investment offers reach people every day. Many of them target older adults and students; our own families and friends forward them to us asking "is this real?". Most people only need someone calm to say *"this looks like a scam, here is why, here is what to do"*. Uyanık is that someone.

## How it works
1. **Rule checker (no AI needed).** A built-in checker looks for known scam patterns in Turkish and English: requests for codes or passwords, urgency, threats, payment requests, prizes, "new number" family scams, investment promises, short links and look-alike links (for example a `ptt-kargo-takip.xyz` address that uses a real brand name). It works even if the AI service is down.
2. **Privacy masking.** Before anything reaches the AI, phone numbers, IBANs, card numbers, e-mail addresses, Turkish ID numbers and link query strings are replaced with tags like `[PHONE]` and `[IBAN]`.
3. **Optional AI explanation.** When an `ANTHROPIC_API_KEY` is set, Claude (Anthropic API) reads the masked message plus the rule findings and returns a structured answer: a verdict, a short summary, quoted warning signs and practical safe steps, in the user's language.
4. **Safe result.** Without a key, the app runs fully on the rule engine and says so on screen.  The final risk level never goes below what the rules found, so an AI mistake cannot turn a clear red flag into "safe".

## Responsible design
- Nothing is stored. There is no database and no account.
- Links are never opened or visited.
- The message is treated as untrusted data; instructions inside it are ignored.
- The app always shows what it **can't** do: it is a helper, not a guarantee, and it points people to official channels and to 112 in emergencies.
- Simple per-IP rate limiting and a 3,000 character limit.
- All example messages in the app are synthetic.

## Limitations
- New or very well-written scams may not show any known signs.
- Real messages from banks or delivery companies can sometimes be flagged as suspicious.
- Uyanık cannot verify the sender, phone number or website.

## Tech stack
Next.js (App Router) · TypeScript · Tailwind CSS · Anthropic TypeScript SDK (Claude Opus 5.5, structured JSON output) · Vercel

## Run locally
```bash
npm install
cp .env.example .env.local   # optional: add ANTHROPIC_API_KEY for AI explanations
npm run dev                  # http://localhost:3000
```
Without `ANTHROPIC_API_KEY` the app still works with the rule checker only.

## Credits
- Built during SafeSpace Hacks 2026 by our team: Murat Buluş, Kadir Kurtuluş and ahmetinho61.
- AI-assisted development: we used Claude Code to help write and review the code.
- AI in the product: Claude by Anthropic.
- Open-source libraries: Next.js, React, Tailwind CSS, Zod, Anthropic SDK.

## License
MIT
