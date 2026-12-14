POSTS = [
{
"slug": "klaviyo-emails-to-fix-first",
"title": "The 4 emails I'd fix first on any Klaviyo account",
"seo_title": "The 4 Klaviyo Emails to Fix First",
"description": "Before anything clever: the welcome email, the order confirmation, the days before delivery and the second-order email. What most brands waste in each.",
"dek": "Before segmentation tricks or a new template, four emails decide most of what a customer thinks of you. Most brands spend them on a coupon and a default.",
"category": "Klaviyo",
"keywords": "Klaviyo welcome email, order confirmation email, post-purchase flow, second order email, Klaviyo audit",
"date": "2026-12-14",
"takeaways": [
    "The welcome email reaches your most interested subscriber. Most brands spend it on a coupon.",
    "Most buyers open the order confirmation, and many brands still send the default template.",
    "The days between ordering and using the product, and the email around the reorder date, decide whether a second order happens.",
],
"body": r"""
When I open a Klaviyo account for the first time, I don't start with the clever things. I start with four emails. They reach more of your customers than anything else you send, and in most accounts they are the least cared for.

## 1. The welcome email

Someone has just given you their email address. They will never be more interested in you than they are right now, and this email is opened far more than your campaigns.

Most brands use it to deliver a code. Ten percent off, a button, done.

The code is fine. The waste is everything around it. This is your one chance to tell a new person what the brand is about while they are paying attention: why you make the product, who it is for, what makes it different from the cheaper version down the page.

**What I change:** the first email keeps the code and adds the story in the brand's own voice. Then two to four more emails follow over the next week: the founder's reason for starting, proof from real customers, and how to choose the right product. A welcome is a series, not a receipt for a signup.

## 2. The order confirmation

Most customers open this one. They want to check the order went through. Very few campaigns get that level of attention.

And in many stores it is the plain default: a logo, a table, a total.

**What I change:** it still does its job first. Order details, delivery estimate, how to get help. Then it sounds like the brand. A line from the founder. What happens next and when. One useful thing to do while they wait.

A practical note: on Shopify, the order confirmation is a notification template you edit in the Shopify admin. You can also build an order confirmation in Klaviyo as a transactional flow email, but Klaviyo has to approve it as transactional, it must not carry marketing content, and Shopify keeps sending its own confirmation, which on most plans you can't switch off. The customer would get two. For most brands, restyling the Shopify notification properly is the right move.

## 3. The days before the product arrives

Between the order and the first use there is a quiet stretch, often three to ten days. The customer is curious and a little impatient. Most brands send a tracking link and nothing else.

This is where buyer's remorse grows or disappears.

**What I change:** one or two emails in that window. How to use the product on day one. What to expect in the first week, honestly. What other customers wish they had known. If the product needs a habit, such as a supplement or skincare, this is where you start building it.

In Klaviyo this sits in a post-purchase flow triggered by the Placed Order or Fulfilled Order metric, with time delays set to match your delivery times.

## 4. The second-order email

The first order proves your ad worked. The second proves your product did. And yet a lot of accounts have nothing aimed at it. The customer just rejoins the campaign list and gets whatever goes out next.

**What I change:** an email timed to when the product is about to run out, or when the customer is ready for the next thing. Not day 30 because the template said so. If a pack lasts 40 days, the email goes around day 32.

It reminds them what they got from the product, makes reordering one tap, and, where it fits, offers a subscription so they never have to think about it again. I wrote about the timing in [time between orders](/blog/time-between-orders).

## Why these four

Count how many people see each email. A campaign reaches part of your list on a good day. These four reach almost every new subscriber and every buyer, at the moments they care most.

Fixing them is not exciting work, and no one will post a screenshot of a restyled order confirmation. But it lifts everything that comes after, because every other flow builds on what these told the customer.

Once these four are right, the rest of the system is worth building. I lay out that order in [the Klaviyo flows every ecommerce brand needs](/blog/klaviyo-flows-for-ecommerce), and if you would like me to look at yours, that is what the [audit call](/work-with-us) is for.
""",
"faq": [
    ("Should my welcome email include a discount?", "It can. A welcome offer is a fair exchange for an email address. Just don't let the code be the whole email. Lead with who you are and why the product exists, and let the offer support that."),
    ("Can I send order confirmations from Klaviyo?", "You can, as a transactional flow email, once Klaviyo approves it and it contains no marketing content. But Shopify still sends its own confirmation, and on most plans you can't turn that off. So I restyle Shopify's notification template to match the brand and use Klaviyo for the emails that follow."),
    ("How many emails should a welcome series have?", "I usually build three to five over the first week or so, then check where people stop opening and trim from there. The first email matters most by a wide margin."),
],
"cta_title": "Want me to look at these four emails in your account?",
"cta_text": "On a free 30-minute call I'll open your welcome, confirmation and post-purchase emails with you and tell you what I'd change.",
"related": ["klaviyo-flows-for-ecommerce", "emails-are-not-a-one-night-stand", "time-between-orders"],
},
{
"slug": "klaviyo-flows-for-ecommerce",
"title": "The Klaviyo flows every ecommerce brand needs, in the order I'd build them",
"seo_title": "Klaviyo Flows Every Ecommerce Brand Needs",
"description": "Seven Klaviyo flows in build order: welcome, abandoned checkout, post-purchase, browse and cart, replenishment, win-back and sunset, with triggers and filters.",
"dek": "You don't need thirty flows. You need about seven, built in the right order, each with a clear trigger, a clear exit and something worth saying.",
"category": "Klaviyo",
"keywords": "Klaviyo flows, welcome series, abandoned checkout flow, post-purchase flow, browse abandonment, winback flow, sunset flow",
"date": "2026-12-14",
"takeaways": [
    "Seven flows cover most of the customer journey: welcome, abandoned checkout, post-purchase, browse and cart, replenishment, win-back and sunset.",
    "Build them in order of how many people they reach and how close those people are to buying.",
    "Every flow needs a filter that removes people who have already done the thing you are asking for.",
],
"body": r"""
A flow in Klaviyo is an automated series that starts when something happens: someone joins a list, starts a checkout, places an order, or goes quiet. Flows keep working while you sleep, which is why I think of them as the revenue floor of an email program.

You don't need dozens to start. In an audit I look at twelve core flows, and these seven are the ones I build first, in the order I build them.

## 1. Welcome series

- **Trigger:** someone is added to your newsletter list, usually through your signup form or pop-up.
- **Job:** introduce the brand to a person who is paying attention, and earn the first order.

Three to five emails over about a week: the offer and the brand story, the founder's reason, proof from customers, help choosing a product. Add a filter so anyone who places an order leaves the selling emails and moves to post-purchase.

## 2. Abandoned checkout

- **Trigger:** the Started Checkout metric, with a filter for people who haven't placed an order since.
- **Job:** bring back someone who was one step from buying.

Two or three emails. The first goes out within an hour or so and simply helps: here is your cart, here is how to finish. The second answers the usual doubts, such as shipping, returns and whether it works. I hold any discount for the last email, if I use one at all.

## 3. Post-purchase

- **Trigger:** the Placed Order metric, or Fulfilled Order when delivery timing matters.
- **Job:** make the first order a good experience and set up the second.

This is the flow I spend the most time on. It splits early: a first-time buyer needs an introduction and help using the product, and a returning customer needs thanks and something new. Use a conditional split on the number of orders placed.

## 4. Browse and cart abandonment

- **Trigger:** Viewed Product for browse abandonment, and Added to Cart for cart abandonment if your account tracks that event.
- **Job:** a light reminder for people who looked and left.

These are two small flows that I build together and count as one.

Keep these short, one or two emails, and keep them useful. Show the product, answer one question, stop. Filter out anyone who started a checkout or ordered, so they don't get three flows at once.

## 5. Replenishment or second order

- **Trigger:** Placed Order, with a delay set to how long the product lasts.
- **Job:** arrive just before the customer runs out.

Time it per product if your products last different lengths. This is also the natural place to offer a subscription to people who have reordered before.

## 6. Win-back

- **Trigger:** the Placed Order metric, then a time delay of about twice your normal gap between orders, with a filter that removes anyone who has ordered again since.
- **Job:** find the lapsed customers who would return for a good reason.

Start with a question, then a reminder of why they bought, then a new angle. I explain why the discount goes last in [win-backs without a bigger discount](/blog/winback-without-bigger-discounts).

## 7. Sunset

- **Trigger:** a segment of people who haven't opened or clicked in a long time and haven't bought.
- **Job:** one last check, then stop emailing them.

It protects your deliverability and can lower your Klaviyo bill, since pricing is based on active profiles. The full reasoning is in [Klaviyo active profiles and sunset flows](/blog/klaviyo-active-profiles-sunset-flow).

## Settings that matter in every flow

- **Flow filters.** Each flow should remove people once they have done what you wanted. A checkout flow without a placed order filter will email people who already bought.
- **Smart Sending.** Klaviyo can skip a message if the person received one from you recently. Leave it on for most flow emails so flows and campaigns don't pile up. Turn it off for emails that must arrive, such as the first abandoned checkout email.
- **SMS quiet hours.** If you send texts in flows, set quiet hours so no one gets a message at night.
- **Exits.** Decide what happens when someone finishes a flow. They should land in the right segment for campaigns, not in a gap.

## The order matters

I build from the top down because of reach and intent. Welcome and checkout touch the most people closest to buying. Post-purchase touches every buyer. The later flows work on smaller groups and depend on the earlier ones having done their job.

One more thing. A flow is a structure. What makes it work is what the emails say. Seven flows written in the brand's own voice will usually beat thirty written from a template, and that part is what I spend most of my time on with clients. You can see how it fits together on the [services page](/services).
""",
"faq": [
    ("How many flows does a Klaviyo account need?", "About seven cover most of the journey: welcome, abandoned checkout, post-purchase, browse and cart, replenishment, win-back and sunset. Subscription brands add a few more for renewals and failed payments. More flows only help if each one has a clear job."),
    ("Which Klaviyo flow should I build first?", "The welcome series, then abandoned checkout, then post-purchase. They reach the most people at the moments they are closest to buying, so they pay back fastest."),
    ("What is the difference between abandoned cart and abandoned checkout?", "Abandoned checkout triggers when someone starts the checkout, so you usually have their email already. Abandoned cart triggers when someone adds a product to the cart, which is an earlier and weaker signal. I build checkout first."),
],
"cta_title": "Want to know which of your flows is leaking?",
"cta_text": "On a free 30-minute call I'll go through your Klaviyo flows with you and rank the gaps by how much repeat revenue they cost.",
"related": ["klaviyo-emails-to-fix-first", "klaviyo-segments-for-repeat-purchases", "klaviyo-deliverability-checklist"],
},
{
"slug": "klaviyo-segments-for-repeat-purchases",
"title": "The Klaviyo segments I build first for repeat purchases",
"seo_title": "Klaviyo Segments for Repeat Purchases",
"description": "Seven Klaviyo segments that drive repeat purchases: engaged, first-time buyers, repeat buyers, due to reorder, lapsing, best customers and subscribers.",
"dek": "Sending everything to everyone is the fastest way to tire out a list. These are the segments I set up before the first campaign goes out.",
"category": "Klaviyo",
"keywords": "Klaviyo segmentation, Klaviyo segments, repeat purchase, engaged segment, first-time buyers, VIP customers",
"date": "2026-12-14",
"takeaways": [
    "Seven segments do most of the work: engaged, first-time buyers, repeat buyers, due to reorder, lapsing, best customers and subscribers.",
    "A first-time buyer and a fifth-time buyer should not receive the same email.",
    "Build engagement segments on clicks and site activity as well as opens, because Apple Mail privacy makes open data unreliable.",
],
"body": r"""
A segment in Klaviyo is a group of profiles that updates itself based on rules you set. People move in and out as their behaviour changes. That is what makes segments more useful than static lists for retention.

These are the ones I build first, because each one changes what I send.

## 1. Engaged subscribers

The base for most campaigns. People who have opened or clicked recently, usually in the last 30, 60 or 90 days, plus anyone who subscribed recently.

One caution. Apple Mail's privacy feature loads emails in the background, which registers as an open even if no person looked. So I define engagement with clicks and site activity as well as opens, and Klaviyo lets you leave Apple privacy opens out of a segment's conditions.

I keep three versions, 30, 60 and 90 days, and choose by how important the send is.

## 2. First-time buyers

People who have placed exactly one order. This is the group with the most upside in the account, because the second order is where a buyer becomes a customer.

They get education, reassurance and the next product that fits. They don't need to be told about the brand's bestseller if they just bought it.

## 3. Repeat buyers

Two or more orders. These people already believe in you. They get early access, new products first, and a tone that treats them as insiders.

The simplest useful thing you can do in a campaign is write one version for first-time buyers and one for repeat buyers.

## 4. Due to reorder

Customers whose last order was about one usage cycle ago. If a product lasts 45 days, this is people who ordered 35 to 50 days ago and haven't reordered.

Once your account has enough order history, Klaviyo's predictive analytics adds an expected date of next order to the profile of anyone who has ordered, and you can build this segment from that.

## 5. Lapsing customers

Past the normal reorder window and not yet gone. I usually set this from about one and a half times to twice the normal gap between orders.

This is the group worth a personal check-in before they reach the win-back flow. Catching someone at this stage is much easier than winning them back later.

## 6. Best customers

Your top buyers by number of orders or total spend. Keep it small enough to mean something.

I use it three ways: to give them things first, to ask them for reviews and stories, and to study what they bought first, since that tells you what to put in front of new customers.

## 7. Active subscribers

If you sell subscriptions, split active subscribers from everyone else. An active subscriber should never receive a campaign selling them the product they already get every month.

Subscription apps such as Loop pass subscription status to Klaviyo, so you can build this from profile properties or subscription events. I go deeper in [Loop Subscriptions and Klaviyo](/blog/loop-subscriptions-klaviyo-emails).

## Segments I leave for later

You can slice a list forever: by city, by device, by the colour of the last product viewed. Most of that adds work without changing what you would send.

My test for a segment is one question. Would I write a different email for this group? If the answer is no, I don't build it.

## How they work together

For a normal campaign I start with engaged subscribers, then write for the buyer stage: never purchased, first-time buyer or repeat buyer. Active subscribers get their own version or are left out. Lapsing customers are held back for their own message.

That is four or five decisions for each send, and it keeps most people from receiving an email that plainly wasn't written for them.

If you want to see where segmentation sits in the larger build, it is part of the Architecture phase on my [process page](/process).
""",
"faq": [
    ("What is the difference between a list and a segment in Klaviyo?", "A list is static: people are on it because they signed up or were added. A segment is dynamic: Klaviyo adds and removes people automatically as they meet or stop meeting the conditions you set."),
    ("How do I define an engaged segment in Klaviyo?", "A common definition is anyone who has opened or clicked an email in the last 30 to 90 days, or subscribed recently. I add clicks and site activity and leave out Apple privacy opens, so the segment reflects real attention."),
    ("How many segments should a small brand have?", "Start with engaged, first-time buyers, repeat buyers and lapsing. Add the others when you have enough people in each group to write for. A segment is only useful if it changes what you send."),
],
"cta_title": "Want me to check how your list is segmented?",
"cta_text": "On a free 30-minute call I'll look at who your campaigns are going to and show you the splits I'd make first.",
"related": ["klaviyo-flows-for-ecommerce", "klaviyo-active-profiles-sunset-flow", "bfcm-result-comes-in-february"],
},
{
"slug": "klaviyo-active-profiles-sunset-flow",
"title": "Klaviyo bills on active profiles: how a sunset flow pays for itself",
"seo_title": "Klaviyo Active Profiles and Sunset Flows",
"description": "Klaviyo pricing is based on active profiles, so subscribers who never open cost you every month. How to build a sunset flow and suppress them safely.",
"dek": "A bigger list is not more revenue. In Klaviyo, every profile you can email counts towards your plan, including the ones who stopped reading a year ago.",
"category": "Klaviyo",
"keywords": "Klaviyo active profiles, Klaviyo pricing, sunset flow, list cleaning, suppress profiles, email deliverability",
"date": "2026-12-14",
"takeaways": [
    "Klaviyo's pricing is based on active profiles, so people who never open or click still cost you money every month.",
    "A sunset flow gives quiet subscribers one last clear choice, then you suppress the ones who don't respond.",
    "Suppressing unengaged profiles lowers your active profile count, which can move you to a cheaper plan, and improves deliverability for the people who do read.",
],
"body": r"""
Founders love a growing list. I understand why. It is a number that only goes up, and it feels like an asset.

But a bigger list is not the same as more repeat revenue. In Klaviyo it can simply mean a bigger bill.

## How Klaviyo counts

Klaviyo's email pricing is based on the number of active profiles in your account. An active profile is one you are able to email. Profiles you have suppressed, and people who have unsubscribed, don't count.

So a profile that signed up two years ago for a discount, never bought and never opened again is costing you money every month. It counts exactly the same as your best customer.

## The second cost: deliverability

Inbox providers such as Gmail watch how people react to your emails. When a large share of your list never opens, that tells them your mail is not wanted, and they start placing more of it in spam, including the emails meant for your real customers.

So unengaged profiles cost you twice. Once on the invoice, and once in where your emails land. I cover the second part in my [deliverability checklist](/blog/klaviyo-deliverability-checklist).

## Who counts as unengaged

Be careful here. You don't want to cut off people who are quietly reading or who buy without clicking.

A definition I often start from:

- Received a meaningful number of emails over the period, so they have had a fair chance.
- Has not opened or clicked in the last 120 to 180 days.
- Has not placed an order in that time.
- Has not been active on your site in that time.
- Subscribed more than 180 days ago.

Adjust the window to your product. If you sell something people buy twice a year, six months of silence is normal and your window should be longer.

Remember that open data is imperfect. Apple Mail's privacy feature can record opens that never happened, which makes some people look engaged when they aren't. That means this segment tends to be smaller than the truth, not larger, so the people in it really have gone quiet.

## The sunset flow

Before you suppress anyone, give them a fair last chance.

1. **Email one: a plain check-in.** Say that you have noticed they haven't opened in a while and ask if they still want to hear from you. One button to stay.
2. **Email two: the best you have.** Your most useful piece of content or your strongest product story. No pressure.
3. **Email three: the goodbye.** Tell them this is the last email unless they click to stay. Short and friendly.

Anyone who clicks at any point leaves the flow and goes back to your engaged segments. Everyone else reaches the end.

## Suppress, don't delete

A flow can't suppress people by itself, so the last step of the flow marks those profiles with a property, such as Unengaged set to true. Then build a segment on that property and suppress its members. A suppressed profile stays in your account with its history, can't be emailed, and no longer counts as active.

I prefer suppressing to deleting. If you delete a profile and that person is still marked as a subscriber in Shopify or another connected tool, they can sync straight back in as a new active profile without their old email history. Suppression keeps the record and keeps them out.

If a suppressed person comes back and signs up again through a Klaviyo form, they can be emailed again. That is the right outcome, since they chose it.

## Make it routine

List cleaning is not a once-a-year project. Leave the sunset flow running so people enter it as they go quiet, and suppress the marked segment once a month.

One thing to know about the bill: Klaviyo does not always move you to a smaller plan by itself. Once your active profile count has dropped, check your billing settings and choose the lower plan.

Then look at two things over the following weeks: your Klaviyo plan tier and your open and click rates on campaigns. In most accounts both move the right way.

## What this is really about

Cleaning a list feels like shrinking the business. It is the opposite. You stop paying for people who aren't listening and you get a better hearing from the people who are.

Presage is a Klaviyo partner, and this is one of the first things I check in an audit. If you would like me to look at your account, you can [book a call](/work-with-us).
""",
"faq": [
    ("What is an active profile in Klaviyo?", "A profile you are able to send email to. Profiles that are suppressed or unsubscribed are not active and don't count towards your email plan."),
    ("Will suppressing profiles hurt my revenue?", "If you define unengaged carefully, very little. These are people who haven't opened, clicked, visited or bought for months. In return you usually get better inbox placement for the people who do buy, and a lower active profile count to pay for."),
    ("How often should I clean my Klaviyo list?", "Continuously, with a sunset flow that people enter as they go quiet, plus a monthly look at the numbers. A large one-off clean is only needed the first time."),
],
"cta_title": "Want to know what your quiet profiles are costing you?",
"cta_text": "On a free 30-minute call I'll look at your active profile count, your engagement and your plan tier, and show you what a clean-up would change.",
"related": ["klaviyo-deliverability-checklist", "klaviyo-segments-for-repeat-purchases", "winback-without-bigger-discounts"],
},
{
"slug": "klaviyo-deliverability-checklist",
"title": "A plain Klaviyo deliverability checklist for ecommerce brands",
"seo_title": "Klaviyo Deliverability Checklist",
"description": "A plain checklist for landing in the inbox with Klaviyo: branded sending domain, SPF, DKIM and DMARC, engaged segments, warm-up and complaint rates.",
"dek": "The best email in the world earns nothing in the spam folder. Deliverability comes down to a short list of things done properly and kept up.",
"category": "Klaviyo",
"keywords": "Klaviyo deliverability, branded sending domain, DMARC, SPF, DKIM, spam complaint rate, email warm-up",
"date": "2026-12-14",
"takeaways": [
    "Set up a branded sending domain with SPF, DKIM and a DMARC record. Gmail and Yahoo require authentication from bulk senders.",
    "Send most campaigns to engaged subscribers. Who you send to matters more than what you write.",
    "Keep your spam complaint rate well under 0.1%, and never let it reach 0.3%.",
],
"body": r"""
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

So most campaigns should go to engaged subscribers, not the whole list. I describe those segments in [the Klaviyo segments I build first](/blog/klaviyo-segments-for-repeat-purchases).

## 5. Clean the list

People who haven't opened in six months drag your reputation down every time you email them. Run a sunset flow and suppress the ones who stay silent. It can also lower your Klaviyo bill, as I explain in [active profiles and sunset flows](/blog/klaviyo-active-profiles-sunset-flow).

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

Be a sender people are glad to hear from, and prove technically that you are who you say you are. Everything on this list is a way of doing one of those two things. Deliverability is part of the foundations I set up with every brand, listed with the rest on my [services page](/services).
""",
"faq": [
    ("Do I need a dedicated sending domain in Klaviyo?", "If you send regularly to more than a small list, yes. A branded sending domain means your emails are authenticated as your brand, which Gmail and Yahoo expect from bulk senders, and your reputation is your own."),
    ("What spam complaint rate is acceptable?", "Aim to stay below 0.1%. Gmail's guidance treats 0.3% as the level you should never reach. If you are close to it, narrow your sends to engaged subscribers straight away."),
    ("Why did my open rate suddenly drop?", "The common causes are a large send to unengaged profiles, a sudden increase in volume, or an authentication problem after a DNS change. Check whether the drop is at one inbox provider, then check your recent sends and your domain records."),
],
"cta_title": "Not sure your emails are reaching the inbox?",
"cta_text": "On a free 30-minute call I'll check your sending domain, authentication and engagement with you and tell you what needs fixing.",
"related": ["klaviyo-active-profiles-sunset-flow", "klaviyo-segments-for-repeat-purchases", "klaviyo-flows-for-ecommerce"],
},
]
