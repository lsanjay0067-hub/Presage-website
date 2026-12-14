# The Klaviyo flows every ecommerce brand needs, in the order I'd build them

You don't need thirty flows. You need about seven, built in the right order, each with a clear trigger, a clear exit and something worth saying.

By Sanjay Tamang, founder of Presage Retention. Published December 14, 2026. Category: Klaviyo. 5 minute read.

## The short version

- Seven flows cover most of the customer journey: welcome, abandoned checkout, post-purchase, browse and cart, replenishment, win-back and sunset.
- Build them in order of how many people they reach and how close those people are to buying.
- Every flow needs a filter that removes people who have already done the thing you are asking for.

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

Start with a question, then a reminder of why they bought, then a new angle. I explain why the discount goes last in [win-backs without a bigger discount](https://www.presageretention.com/blog/winback-without-bigger-discounts).

## 7. Sunset

- **Trigger:** a segment of people who haven't opened or clicked in a long time and haven't bought.
- **Job:** one last check, then stop emailing them.

It protects your deliverability and can lower your Klaviyo bill, since pricing is based on active profiles. The full reasoning is in [Klaviyo active profiles and sunset flows](https://www.presageretention.com/blog/klaviyo-active-profiles-sunset-flow).

## Settings that matter in every flow

- **Flow filters.** Each flow should remove people once they have done what you wanted. A checkout flow without a placed order filter will email people who already bought.
- **Smart Sending.** Klaviyo can skip a message if the person received one from you recently. Leave it on for most flow emails so flows and campaigns don't pile up. Turn it off for emails that must arrive, such as the first abandoned checkout email.
- **SMS quiet hours.** If you send texts in flows, set quiet hours so no one gets a message at night.
- **Exits.** Decide what happens when someone finishes a flow. They should land in the right segment for campaigns, not in a gap.

## The order matters

I build from the top down because of reach and intent. Welcome and checkout touch the most people closest to buying. Post-purchase touches every buyer. The later flows work on smaller groups and depend on the earlier ones having done their job.

One more thing. A flow is a structure. What makes it work is what the emails say. Seven flows written in the brand's own voice will usually beat thirty written from a template, and that part is what I spend most of my time on with clients. You can see how it fits together on the [services page](https://www.presageretention.com/services).

## Questions founders ask me

### How many flows does a Klaviyo account need?

About seven cover most of the journey: welcome, abandoned checkout, post-purchase, browse and cart, replenishment, win-back and sunset. Subscription brands add a few more for renewals and failed payments. More flows only help if each one has a clear job.

### Which Klaviyo flow should I build first?

The welcome series, then abandoned checkout, then post-purchase. They reach the most people at the moments they are closest to buying, so they pay back fastest.

### What is the difference between abandoned cart and abandoned checkout?

Abandoned checkout triggers when someone starts the checkout, so you usually have their email already. Abandoned cart triggers when someone adds a product to the cart, which is an earlier and weaker signal. I build checkout first.

## Want to know which of your flows is leaking?

On a free 30-minute call I'll go through your Klaviyo flows with you and rank the gaps by how much repeat revenue they cost. [Book a free audit call](https://www.presageretention.com/work-with-us).

More articles: [Presage Retention blog](https://www.presageretention.com/blog/index.md)
