// What Claude knows about Presage. Editable on the Context page; these are the starting values.
export const CONTEXT_FIELDS = [
  {
    key: 'about',
    label: 'About Presage',
    hint: 'What we are and what we do',
    value: `Presage Retention is a brand-focused retention studio for ecommerce brands, founded and run by Sanjay Tamang. We use email as a brand channel: Klaviyo flows and campaigns (with SMS alongside) that carry the story customers stay for and turn it into repeat purchases. Klaviyo partner and Shopify partner. The founder builds and runs every program; the roster is capped so each brand gets depth. Brands keep their accounts, data, flows, templates and copy.`,
  },
  {
    key: 'icp',
    label: 'Who we want',
    hint: 'The ideal client, and who to skip',
    value: `DTC / Shopify brands doing roughly $1M to $8M a year, an email list of 15k+, and a repeat-purchase or subscription model (skincare, supplements, coffee and tea, pet, food and drink, home fragrance, apparel basics). Founder-led, still close to the brand story. Already on Klaviyo or ready to move.
Skip: dropshippers, marketplaces-only sellers, one-off purchase products with no repeat, brands under ~$500k, agencies and freelancers selling the same service.`,
  },
  {
    key: 'offer',
    label: 'Offer',
    hint: 'What we sell and how',
    value: `Starts with the Audit: every gap in brand, deliverability, data and core flows ranked by impact on repeat revenue. Then the Architecture: rebuild the flows that carry the revenue floor (welcome, post-purchase, browse/cart abandonment, winback, replenishment) and set narrative, segmentation and campaign foundations. Then monthly Compounding. Flat monthly retainer, 90-day initial period, then month to month. Measured on revenue per recipient, repeat purchase rate, flow contribution and cohort LTV.`,
  },
  {
    key: 'proof',
    label: 'Proof',
    hint: 'Results, clients, numbers you can mention',
    value: `(Add real results here: client names you can mention, revenue lifts, flow numbers. Claude will only use what is written here and never invent results.)`,
  },
  {
    key: 'voice',
    label: 'Voice and rules',
    hint: 'How messages should sound',
    value: `Founder to founder. Short, warm, specific. Open on something real about their brand (a product, a launch, a line from their site or post), not on us. One idea, one clear and easy ask (a quick look, a 15-minute call, "want me to send it?"). No hype, no "I hope this finds you well", no em dashes, no fake familiarity, no discount talk. First touch under 120 words; follow-ups and DMs under 60. Email gets a lowercase, specific subject line.`,
  },
  {
    key: 'hunt',
    label: 'Lead search focus',
    hint: 'What the lead finder looks for',
    value: `Founders and operators of DTC / Shopify brands who in the last 7 days publicly said they need help with email marketing, retention, Klaviyo, flows, lifecycle or CRM: asking for recommendations, hiring a retention / email / CRM / lifecycle marketer, posting an Upwork or Contra job for Klaviyo or email flows, or complaining that email revenue, repeat rate or LTV is weak.
Places: LinkedIn posts and job posts, Upwork, Contra, Reddit (r/shopify, r/ecommerce, r/klaviyo, r/DTC, r/entrepreneur), X, Indie Hackers, Shopify Community, Wellfound.
Niches to favour: skincare, supplements, coffee and tea, pet, food and drink, home fragrance, apparel basics.`,
  },
];

export const defaultContext = () => Object.fromEntries(CONTEXT_FIELDS.map((f) => [f.key, f.value]));

export function contextText(ctx = {}) {
  const merged = { ...defaultContext(), ...ctx };
  return CONTEXT_FIELDS.map((f) => `## ${f.label}\n${(merged[f.key] || '').trim()}`).join('\n\n');
}
