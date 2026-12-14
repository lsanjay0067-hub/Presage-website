POSTS = [
{
"slug": "loop-subscriptions-klaviyo-emails",
"title": "Loop Subscriptions and Klaviyo: the subscription emails worth building",
"seo_title": "Loop Subscriptions + Klaviyo Email Flows",
"description": "The seven subscription emails to build in Klaviyo with Loop Subscriptions, from the welcome and upcoming order to failed payments and cancellation.",
"dek": "A subscription app handles the billing. It doesn't make anyone want to stay. That part happens in the emails around each order, and most brands leave them on default.",
"category": "Subscriptions",
"keywords": "Loop Subscriptions, Loop Klaviyo integration, subscription emails, upcoming order email, Shopify subscriptions, subscription retention",
"date": "2026-12-14",
"takeaways": [
    "Loop Subscriptions runs the subscription on Shopify. Connected to Klaviyo, its subscription events can trigger flows written in your brand's voice.",
    "The upcoming order email is the most important one. A charge nobody expected is a common reason people cancel.",
    "Keep active subscribers out of promotions that sell them the product they already receive.",
],
"body": r"""
If you sell something people use up, such as supplements, coffee, skincare or pet food, a subscription is one of the strongest retention tools you have. It turns the question of whether a customer reorders into a default.

But a subscription only fixes the billing. Whether people stay past the third month depends on how the subscription feels, and most of that feeling comes from email.

## How Loop and Klaviyo fit together

Loop Subscriptions is a subscription app for Shopify. It runs the recurring orders and gives customers a portal where they can skip a delivery, swap a product, change the date or frequency, pause or cancel.

Loop has a Klaviyo integration. Once it is connected, Loop sends subscription events into Klaviyo, such as a subscription starting, an order coming up, a payment failing or a cancellation. Each one shows up in Klaviyo as a metric, and any metric can trigger a flow.

That means your subscription emails can live in Klaviyo next to everything else, in your design and your voice, not in a plain system template.

A practical note: after you connect the two, open Metrics in Klaviyo and look at which Loop events are arriving and what data each one carries. Build your flows from what you see there, because integrations change over time.

## 1. The subscription welcome

- **When:** right after someone starts a subscription.
- **Job:** remove the fear of being trapped.

Tell them plainly when the next order ships, how much it will be, and how to skip, change or cancel. It sounds backwards, but showing the exit on day one makes people more comfortable staying.

## 2. The upcoming order email

- **When:** a few days before each charge.
- **Job:** no surprises.

This is the most important subscription email. Customers who are charged without warning feel tricked, and that feeling leads to cancellations and payment disputes.

Give the date, the items and the total, with clear links to skip this delivery, swap a product or change the date. Some people will skip. A skipped month is far better than a lost subscriber.

It is also the natural place to offer a one-time add-on to the box.

## 3. The failed payment emails

- **When:** a charge doesn't go through.
- **Job:** get the card updated without making it awkward.

A real share of subscription churn is not a decision at all. A card expired or a bank declined the charge. Loop retries payments on a schedule, and your emails do the rest: a friendly note saying the payment didn't go through and a direct link to update the card. Send two or three over the retry period. Check whether Loop sends the failed payment event on every attempt or only once, because that decides whether you space the emails with time delays.

## 4. After a skip or a pause

- **When:** someone skips or pauses.
- **Job:** find out why, quietly.

A skip often means they have too much product. If it happens twice, suggest a longer interval. One short email with a way to change the frequency can save the subscription.

## 5. The first few orders

- **When:** between the first and third deliveries.
- **Job:** build the habit.

The early months are where a subscription is most at risk. Use them to teach: how to use the product, what results to expect and when, and how other customers fit it into their day. People who build the habit tend to stay.

## 6. Milestones

- **When:** the third order, the sixth, a year.
- **Job:** notice them.

Thank long-standing subscribers and give them something that isn't a discount: early access, a small gift, a note from the founder. It costs little, and it is exactly the kind of attention a relationship is made of.

## 7. After a cancellation

- **When:** someone cancels.
- **Job:** leave the door open.

Confirm it without guilt. A few weeks later, send one email with a way back, ideally shaped by the reason they gave: a different product, a smaller size or a longer interval.

## Keep subscribers out of the wrong emails

Once subscription status is in Klaviyo, use it everywhere. An active subscriber shouldn't get a campaign offering 20% off the first order of the product they already receive every month.

Build a segment of active subscribers and decide on every campaign whether they get a different version or none. I cover that with the other core segments in [the Klaviyo segments I build first](/blog/klaviyo-segments-for-repeat-purchases).

## Where to start

If you only build two, build the upcoming order email and the failed payment emails. They protect the subscribers you already have. Then add the welcome and the first-orders series.

For the other half of the picture, the cancellation flow and the offers that keep people, see [how to reduce subscription churn with Loop and email](/blog/reduce-subscription-churn-loop).
""",
"faq": [
    ("Does Loop Subscriptions integrate with Klaviyo?", "Yes. Loop has a Klaviyo integration that sends subscription events into Klaviyo, where they appear as metrics you can use to trigger flows and build segments. Check Metrics in Klaviyo after connecting to see exactly which events are available."),
    ("Which subscription email matters most?", "The upcoming order email, sent a few days before each charge. It prevents surprise charges, gives people an easy way to skip or swap, and reduces cancellations that come from feeling caught out."),
    ("Should subscription emails come from Loop or from Klaviyo?", "Either can work. I prefer Klaviyo for the customer-facing ones, because they match the rest of your emails in design and voice and you can see their results alongside your other flows."),
],
"cta_title": "Want your subscription emails to sound like your brand?",
"cta_text": "On a free 30-minute call I'll look at what your subscribers receive today, from signup to renewal, and show you what I'd build first.",
"related": ["reduce-subscription-churn-loop", "one-time-buyers-to-subscribers", "klaviyo-segments-for-repeat-purchases"],
},
{
"slug": "reduce-subscription-churn-loop",
"title": "How to reduce subscription churn on Shopify with Loop and email",
"seo_title": "Reduce Subscription Churn With Loop",
"description": "Subscription churn has two causes: people who choose to cancel and payments that fail. How to reduce both on Shopify with Loop Subscriptions and email.",
"dek": "Subscribers leave for two very different reasons. Some decide to cancel. Others never decide anything, and their card simply fails. Each needs its own fix.",
"category": "Subscriptions",
"keywords": "subscription churn, reduce churn, Loop Subscriptions, cancellation flow, dunning, failed payments, Shopify subscriptions",
"date": "2026-12-14",
"takeaways": [
    "Churn comes in two kinds: people who choose to cancel, and payments that fail. They need different fixes.",
    "Most reasons for cancelling have a better answer than a discount: skip, pause, a longer interval or a different product.",
    "The first three orders are where most subscribers decide whether to stay. That is where your emails should work hardest.",
],
"body": r"""
When a founder tells me their subscription churn is too high, my first question is which kind. There are two, and treating them as one problem is why most fixes don't work.

## The two kinds of churn

**Voluntary churn** is a person deciding to cancel. They had too much product, it cost too much, it didn't work for them, or they didn't like being charged without warning.

**Involuntary churn** is a payment that fails. The card expired, the bank declined it, there wasn't enough money that day. The customer didn't choose to leave. They may not even know.

Look at your cancellations and separate these two before you change anything.

## Fixing involuntary churn

This is the easier one, and it is often larger than founders expect.

- **Retry on a schedule.** Loop Subscriptions has dunning management, which retries failed payments over a period you set, not once.
- **Tell the customer.** Send a plain, friendly email when a payment fails, with a direct link to update the card. Follow up once or twice during the retry period.
- **Warn before a card expires**, if you have that information, so the failure never happens.

Keep the tone light. Nobody did anything wrong. The email should read like a favour, not a bill.

## Fixing voluntary churn: start with the reason

People cancel for a handful of reasons, and each one has a better answer than goodbye.

- **I have too much.** Offer a skip, a pause or a longer interval. This is one of the most common reasons for products people use up, and the easiest to solve.
- **It's too expensive.** Offer a smaller size or a longer interval first. A discount is the last option, not the first.
- **It isn't working for me.** Offer help. How to use it, how long results take, or a swap to a product that suits them better.
- **I didn't expect the charge.** This one is your fault, and it is fixed earlier with the upcoming order email.
- **I only wanted to try it.** Fair enough. Let them go kindly and stay in touch.

## The cancellation flow

Loop lets you build a cancellation flow in the customer portal. When someone clicks cancel, it asks why, then shows an alternative that matches the answer.

That matching is the whole point. If someone says they have too much product and you offer 15% off, you have missed what they told you. If you offer to push the next delivery out by a month, you have solved their problem and kept the subscriber.

A few rules I follow:

1. **Ask one question.** Why are you cancelling, with five or six clear options.
2. **Offer one alternative per reason.** Not a wall of choices.
3. **Make cancelling easy if they still want to.** Trapping people creates payment disputes and bad reviews, and they leave anyway.
4. **Read the reasons every month.** They are the most honest feedback your product gets.

## Make flexibility visible before they need it

Many cancellations happen because the customer didn't know they could skip or pause. They saw two choices: keep paying or cancel.

So say it early and often. In the subscription welcome, in every upcoming order email, on the product page. I list those emails in [the subscription emails worth building](/blog/loop-subscriptions-klaviyo-emails).

## The first three orders

Subscribers are most at risk in the early months, before the product has become a habit. If someone gets through the third delivery, they tend to stay much longer.

So I put most of the email effort there:

- Before the first box: what is coming and when.
- After the first box: how to use it and what to expect, honestly.
- Before the second charge: a reminder, the date and the option to change it.
- Around the third order: results, stories from other customers, a thank you.

This is where the brand does the work. People don't stay subscribed to a product. They stay subscribed to something they have come to believe in and built into their day.

## What to measure

- **Churn by subscription month.** What share of people who start are still active at month one, two, three and six. The shape tells you where the problem is.
- **Voluntary and involuntary churn, separately.**
- **Cancellation reasons**, by share.
- **Saves.** How many people who started to cancel took an alternative.
- **Skips and pauses.** A rising skip rate is an early warning, and also a sign your flexibility is working.

Don't judge a change after one week. Subscription numbers move slowly, so give each change at least one or two billing cycles.

## Where email fits

Loop handles the mechanics: billing, retries, the portal and the cancellation flow. Email handles the reasons to stay. You need both, and they should tell the same story.

That second half is the work I do with brands, and you can see how I approach it on the [process page](/process).
""",
"faq": [
    ("What is a good subscription churn rate?", "It depends heavily on the product and price, so I'd track your own trend. The most useful view is survival by month: of the people who start, what share is still active at months one, three and six. Improve that curve and the single churn number follows."),
    ("What is the difference between voluntary and involuntary churn?", "Voluntary churn is a customer choosing to cancel. Involuntary churn is a subscription ending because a payment failed, often without the customer intending to leave. The first is solved with flexibility and better emails, the second with payment retries and card update reminders."),
    ("Does offering a discount at cancellation work?", "Sometimes, for people who say price is the reason. For everyone else it misses the point. Match the offer to the reason: a pause when they have too much product, help when it isn't working for them, and a discount only as the last option when the reason is price."),
],
"cta_title": "Want to see where your subscribers are dropping off?",
"cta_text": "On a free 30-minute call I'll go through your subscription emails and cancellation reasons with you and show you what I'd fix first.",
"related": ["loop-subscriptions-klaviyo-emails", "one-time-buyers-to-subscribers", "winback-without-bigger-discounts"],
},
{
"slug": "one-time-buyers-to-subscribers",
"title": "Turning one-time buyers into subscribers without a bigger discount",
"seo_title": "Turn One-Time Buyers Into Subscribers",
"description": "Who to ask, when to ask and what to say when moving one-time buyers onto a subscription, without leaning on a bigger discount. Built for Shopify and Klaviyo.",
"dek": "The best future subscribers are already on your list. They have bought the same product more than once on their own. You only have to ask at the right moment.",
"category": "Subscriptions",
"keywords": "subscribe and save, convert to subscription, one-time buyers, subscription upsell, Klaviyo subscription flow, Shopify subscriptions",
"date": "2026-12-14",
"takeaways": [
    "Your best subscription prospects have already bought the same product twice or more on their own.",
    "Ask around the reorder date, when they are about to buy again anyway.",
    "Sell control and convenience first. A small saving helps, and it shouldn't be the whole pitch.",
],
"body": r"""
Most brands push subscriptions in one place: a subscribe and save button on the product page, shown to every visitor, including people who have never tried the product.

Some of those people subscribe. A lot of them cancel after the first box, because they committed before they knew whether they liked it.

There is a better audience, and you already have it.

## Who to ask

Look for customers who have bought the same consumable product two or more times as one-time purchases. They have already shown you three things:

- They like it.
- They finish it.
- They come back without being pushed.

That is a subscriber who hasn't been asked yet.

In Klaviyo you can build this as a segment: placed an order containing the product at least twice, and not an active subscriber. Your subscription app passes subscription status into Klaviyo, which is what makes the second condition possible.

Leave out products that don't run out. A subscription for something a customer buys once a year is a cancellation waiting to happen.

## When to ask

The best moment is just before they would reorder anyway.

If your normal gap between orders is 45 days, send the invitation around day 35 to 40. They are about to spend the money in any case. You are only offering an easier way to do it. I explain how to find that number in [time between orders](/blog/time-between-orders).

Two other good moments:

- **In the post-purchase flow after a second order.** They have just confirmed they are a repeat buyer.
- **In the replenishment reminder itself.** Put two buttons side by side: reorder once, or get it automatically.

## What to say

Most subscription pitches lead with the saving, 15% off every order. That works on people who care about price, and those tend to be the first to cancel when a cheaper option appears.

I lead with what a repeat buyer actually wants:

1. **Never run out.** They have already had the morning where the jar was empty.
2. **Stay in control.** Skip, pause, swap or change the date whenever they like. Say this clearly, because fear of being trapped is one of the main reasons people don't subscribe.
3. **A little off, or a little extra.** A modest saving or a gift, mentioned third.

The message is simple. You already buy this every six weeks. Let us take care of it, and you can change it at any time.

## Mind the margin

Before you set the subscription discount, do the arithmetic. On a product with a 50% gross margin, 15% off takes 30% of your profit on every order, for as long as the subscription runs.

That can still be a good trade, because a subscriber usually orders more often and for longer than a one-time buyer. But it is a real cost. A smaller saving plus a benefit that costs you less, such as free shipping, early access or a gift on the third order, often keeps people just as well.

## Make it easy to say yes

The invitation should take the customer straight to the product, with the subscription option already selected where your theme allows it, in the size and frequency that match what they have been buying.

Suggest a frequency from their own history. If they have reordered every seven weeks, don't default them to every four. A subscription that sends too much product tends to be cancelled by the third box.

Subscription apps such as Loop Subscriptions also let existing subscribers add products and change their plan in the customer portal, which makes it easy to grow a subscription once it has started.

## After they say yes

The first subscription order is where doubt creeps in. Send a clear welcome: when the next charge is, how to change anything, and who to contact. Then send a reminder before each renewal.

I list those emails in [the subscription emails worth building](/blog/loop-subscriptions-klaviyo-emails), and what to do when someone starts to cancel in [how to reduce subscription churn](/blog/reduce-subscription-churn-loop).

## What to expect

Don't expect everyone to convert. Plenty of loyal customers like buying when they choose, and that is fine. They are still good customers.

The aim is narrower: give people who already behave like subscribers an easier way to keep doing what they do. Those subscribers stay, because they chose the product long before they chose the subscription.
""",
"faq": [
    ("Who should I offer a subscription to?", "Customers who have bought the same consumable product at least twice as one-time purchases. They have already shown they like it and reorder on their own, so they are far more likely to stay than someone subscribing on a first visit."),
    ("How much discount should subscribe and save offer?", "Enough to be noticed, small enough to protect your margin. Work out what the discount costs you on every order, and consider pairing a smaller saving with free shipping or a gift, which can cost you less."),
    ("When is the best time to ask a customer to subscribe?", "Just before they would reorder anyway, based on your normal gap between orders, or right after their second purchase. At both moments the customer is already planning to buy again."),
],
"cta_title": "Want to find the subscribers already on your list?",
"cta_text": "On a free 30-minute call I'll look at your repeat buyers with you and show you who I'd invite to subscribe, and when.",
"related": ["loop-subscriptions-klaviyo-emails", "time-between-orders", "reduce-subscription-churn-loop"],
},
]
