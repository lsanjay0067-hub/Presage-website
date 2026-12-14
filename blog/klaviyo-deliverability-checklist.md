# A plain Klaviyo deliverability checklist for ecommerce brands

The best email in the world earns nothing in the spam folder. Deliverability comes down to a short list of things done properly and kept up.

By Sanjay Tamang, founder of Presage Retention. Published December 14, 2026. Category: Klaviyo. 4 minute read.

## The short version

- Set up a branded sending domain with SPF, DKIM and a DMARC record. Gmail and Yahoo require authentication from bulk senders.
- Send most campaigns to engaged subscribers. Who you send to matters more than what you write.
- Keep your spam complaint rate well under 0.1%, and never let it reach 0.3%.

Deliverability is whether your emails reach the inbox. It is easy to ignore, because nothing visibly breaks. Revenue just gets a little softer every month and nobody can say why.

Here is the checklist I work through on every account.

## 1. Send from your own domain

By default a new Klaviyo account sends through a shared domain. Set up a branded sending domain, sometimes called a dedicated sending domain, so your emails are signed as coming from you.

That means adding a few DNS records at your domain provider. Klaviyo walks you through it and checks the records once they are in.

## 2. Authenticate: SPF, DKIM and DMARC

These three records prove to inbox providers that an email claiming to be from your brand really is.

- **SPF** lists who is allowed to send for your domain.
- **DKIM** signs each email so providers can tell it was not altered on the way.
- **DMARC** tells providers what to do when the first two fail, and sends you reports.

Since early 2024, Gmail and Yahoo require bulk senders to authenticate their mail, publish a DMARC record and offer one-click unsubscribe. Microsoft added similar rules for Outlook addresses in 2025. Gmail counts anyone sending around 5,000 or more emails a day to its users as a bulk sender, so for most growing brands this is not optional.

Start DMARC with a monitoring policy so nothing is blocked while you check that all your legitimate senders pass. Tighten it once the reports look clean.

## 3. Warm up before you send to everyone

A new sending domain has no reputation. If your first send goes to your entire list, providers see a stranger sending a lot of mail and act accordingly.

For the first few weeks, send only to your most engaged people, then widen step by step: 30-day engaged, then 60, then 90. Flows help here, because they send steadily to people who have just done something.

## 4. Send to people who want it

This is the big one. Inbox providers judge you by how recipients react: opens, clicks and replies help you, and deletes without reading and spam reports hurt.

So most campaigns should go to engaged subscribers, not the whole list. I describe those segments in [the Klaviyo segments I build first](https://www.presageretention.com/blog/klaviyo-segments-for-repeat-purchases).

## 5. Clean the list

People who haven't opened in six months drag your reputation down every time you email them. Run a sunset flow and suppress the ones who stay silent. It can also lower your Klaviyo bill, as I explain in [active profiles and sunset flows](https://www.presageretention.com/blog/klaviyo-active-profiles-sunset-flow).

## 6. Watch complaints, not just opens

The spam complaint rate is one of the numbers providers watch most closely. Gmail's guidance is to stay below 0.1% and never reach 0.3%.

Klaviyo shows spam complaints for each campaign and flow, and Google Postmaster Tools shows how Gmail sees your domain. Check both after large sends.

If complaints rise, the usual causes are sending to old profiles, sending much more often than people expected, or a signup process that didn't make clear what they were agreeing to.

## 7. Make unsubscribing easy

A hidden unsubscribe link doesn't keep subscribers. It turns them into spam reports, which hurt far more. Keep the link visible and make it one click.

## 8. Keep your sending steady

Sudden jumps look suspicious. If you email twice a week all year and then send twice a day during a sale, widen your audience gradually in the weeks before, so the jump in volume isn't a shock.

## 9. Write emails like a real sender

A few habits that help:

- Use real text, not one large image with everything in it.
- Use a from name people recognise and an address they can reply to.
- Keep subject lines honest. Tricks earn one open and a pile of complaints.
- Collect email addresses properly. Never buy a list.

## How to tell something is wrong

Signs worth acting on:

- Open rates drop at one provider, such as Gmail, while others stay normal.
- Flow revenue falls while traffic is steady.
- Klaviyo's deliverability reporting shows rising bounces or complaints.

If you see those, go back to step four first. Narrow your sends to the most engaged people for two or three weeks and let your reputation recover before widening again.

## The short version of all this

Be a sender people are glad to hear from, and prove technically that you are who you say you are. Everything on this list is a way of doing one of those two things. Deliverability is part of the foundations I set up with every brand, listed with the rest on my [services page](https://www.presageretention.com/services).

## Questions founders ask me

### Do I need a dedicated sending domain in Klaviyo?

If you send regularly to more than a small list, yes. A branded sending domain means your emails are authenticated as your brand, which Gmail and Yahoo expect from bulk senders, and your reputation is your own.

### What spam complaint rate is acceptable?

Aim to stay below 0.1%. Gmail's guidance treats 0.3% as the level you should never reach. If you are close to it, narrow your sends to engaged subscribers straight away.

### Why did my open rate suddenly drop?

The common causes are a large send to unengaged profiles, a sudden increase in volume, or an authentication problem after a DNS change. Check whether the drop is at one inbox provider, then check your recent sends and your domain records.

## Not sure your emails are reaching the inbox?

On a free 30-minute call I'll check your sending domain, authentication and engagement with you and tell you what needs fixing. [Book a free audit call](https://www.presageretention.com/work-with-us).

More articles: [Presage Retention blog](https://www.presageretention.com/blog/index.md)
