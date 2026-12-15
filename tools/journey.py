"""Writes the customer journey map into every page that shows it.

Run from anywhere:  python3 tools/journey.py   (or: npm run journey)

The map lives on the home page and the process page. Both copies are generated
from the STEPS list below, so edit a step here and run this script. It also
writes the map as text into process.md and llms-full.txt. `npm test` fails
when the copies differ. The tools/ folder is not deployed.
"""
import html, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = ["index.html", "process.html"]

# key, column, row, kind, label, note, leads to, starts-when line, steps, closing line
# A step is (lead, text). `numbered` False draws the steps as plain points.
STEPS = [
    dict(key="entry", c=2, r=1, hub=True, kind="Entry", note="4 steps", label="High-converting pop-ups", to="bought notyet subscribed",
         when="a new visitor has been on your site for a few seconds, or is about to leave.",
         steps=[("One clear reason to join.", "Your offer or your story, shown once per visitor and not on every page."),
                ("Email first, phone second.", "The email comes first. SMS is an optional second step, so asking for a number never costs you the signup."),
                ("One question.", "What they are shopping for, saved to their profile so later emails can be about that."),
                ("Sorted on the way in.", "Each signup is tagged by where it came from and sent down the branch that fits.")],
         then="Hands over to one of the three branches below."),

    dict(key="bought", c=1, r=2, kind="Branch", note="one-time buyers", label="Purchased", to="post", numbered=False,
         when="someone places an order that is not a subscription.",
         steps=[("First order or repeat order.", "First-time buyers get the full post-purchase story. Repeat buyers skip what they already know."),
                ("What they bought.", "The product decides which tips, which cross-sell and which timing they get."),
                ("Time since the last order.", "When about twice the usual reorder gap has passed, they move to win-back.")],
         then="Leads into post-purchase, cross-sell and win-back."),
    dict(key="notyet", c=2, r=2, kind="Branch", note="on the list, no order", label="Not purchased yet", to="welcome", numbered=False,
         when="someone joins your list and has not ordered yet.",
         steps=[("Just signed up.", "They start the welcome nurture."),
                ("Looked at a product.", "Browse abandonment picks it up."),
                ("Started a checkout.", "Abandoned cart takes over and the other flows step back, so nobody gets three emails in a day.")],
         then="The moment they order, they leave this branch and move to Purchased."),
    dict(key="subscribed", c=3, r=2, kind="Branch", note="subscribers", label="Product subscribed", to="subwelcome", numbered=False,
         when="someone starts a subscription to your product through your subscription app on Shopify.",
         steps=[("Active.", "They get the subscriber welcome, then a reminder before each charge."),
                ("Payment failed.", "Recovery emails start, with a direct link to update the card."),
                ("Skipped, paused or cancelled.", "The save flow responds to what they did and why.")],
         then="Subscribers are kept out of promotions for the product they already receive."),

    dict(key="post", c=1, r=3, kind="Flow", note="4 emails", label="Post-purchase", to="cross",
         when="an order is placed.",
         steps=[("Right away.", "A thank-you in your brand's voice and what happens next. This is not the receipt."),
                ("Around delivery.", "How to use the product and get the best result from day one."),
                ("About a week in.", "A check-in, answers to the common questions and the story behind the product."),
                ("Two to three weeks in.", "A review request, once they have had time to use it.")],
         then="Stops when they order again. Timing follows your delivery times."),
    dict(key="welcome", c=2, r=3, kind="Flow", note="5 emails", label="Welcome nurture", to="postnurture",
         when="someone joins through a pop-up or signup form.",
         steps=[("Immediately.", "What you promised them, plus who you are in your own voice."),
                ("Day 1.", "Why the brand exists, from the founder."),
                ("Day 3.", "Proof from real customers."),
                ("Day 5.", "How to choose the right product for them."),
                ("Day 7.", "A reminder before the welcome offer ends.")],
         then="Stops when they order. Buyers move straight to post-purchase."),
    dict(key="subwelcome", c=3, r=3, kind="Flow", note="4 emails", label="Subscriber welcome", to="renewal",
         when="a subscription begins.",
         steps=[("Immediately.", "The next charge date, the price, and how to skip, change or cancel. Showing the exit makes people comfortable staying."),
                ("On delivery.", "How to make the product part of their day."),
                ("Week 2.", "What results to expect and when."),
                ("Before the second order.", "A heads-up with links to skip or swap.")],
         then="Hands over to renewal reminders from the second order on."),

    dict(key="cross", c=1, r=4, kind="Flow", note="3 emails", label="Cross-sell", to="winback",
         when="two to three weeks have passed since delivery, or the first product is about half used.",
         steps=[("The natural next product.", "The one that goes best with what they bought, and why."),
                ("Proof.", "Customers who use both, in their own words."),
                ("The routine or bundle.", "A small incentive only if the first two emails did not land.")],
         then="Skips anyone who already owns the product it would suggest."),
    dict(key="postnurture", c=2, r=4, kind="Flow", note="4 emails", label="Post-nurture", to="cart",
         when="the welcome nurture ends and they still have not ordered.",
         steps=[("Week 2.", "The problem your product solves, told as a story."),
                ("Week 3.", "How it is made and what goes into it."),
                ("Week 4.", "One customer's experience, start to finish."),
                ("Week 5.", "Your best sellers and where to start.")],
         then="After that they join your regular campaigns. Stops when they order."),
    dict(key="renewal", c=3, r=4, kind="Flow", note="4 emails", label="Renewal and payment recovery", to="save",
         when="a charge is a few days away, or a payment fails.",
         steps=[("3 days before a charge.", "The date, items and total, with links to skip, swap or change the date, and a one-time add-on for the next box."),
                ("Payment failed.", "A friendly note and a direct link to update the card."),
                ("A few days later.", "A second reminder while the charge is being retried."),
                ("Last notice.", "What happens to the subscription if the card is not updated.")],
         then="Stops as soon as the order goes through."),

    dict(key="winback", c=1, r=5, kind="Flow", note="4 emails", label="Win-back", to="campaign",
         when="about twice your normal gap between orders has passed with no order.",
         steps=[("What is new.", "New products and improvements since their last order. No discount."),
                ("A nudge that fits the reason.", "Ran out, did not suit them, or had too much? Each gets a different answer."),
                ("Your best proof.", "The product and the story most people come back for."),
                ("A modest offer.", "Only for people who clicked the earlier emails, and with an end date.")],
         then="Still silent after that? They get a last check-in and then stop receiving campaigns."),
    dict(key="cart", c=2, r=5, kind="Flow", note="3 emails", label="Abandoned cart", to="browse",
         when="someone adds to cart or starts a checkout and has not ordered a few hours later.",
         steps=[("Within a few hours.", "A reminder showing what they left. No discount."),
                ("The next day.", "An answer to the usual hesitation: shipping, returns, sizing or how it works."),
                ("Two to three days in.", "Reviews of that product. An incentive only for first-time buyers, if you offer one at all.")],
         then="Stops the moment they order."),
    dict(key="save", c=3, r=5, kind="Flow", note="4 emails", label="Skip, pause and cancel save", to="campaign",
         when="a subscriber skips, pauses or cancels.",
         steps=[("After a second skip.", "An offer to move to a longer interval, since skipping usually means too much product."),
                ("Before a pause ends.", "A check-in, so the next charge is not a surprise."),
                ("On cancellation.", "A confirmation without guilt and one question: why?"),
                ("Two to four weeks later.", "A way back that matches their reason: another product, a smaller size or a slower rhythm.")],
         then="Stops when they restart."),

    dict(key="browse", c=2, r=6, kind="2 flows", note="2 emails each", label="Site and browse abandonment", to="campaign",
         when="someone views a product, or visits and leaves without viewing one, and does not add to cart.",
         steps=[("Browse, a few hours later.", "The product they looked at and one useful thing about it."),
                ("Browse, the next day.", "Reviews and the best sellers in that range."),
                ("Site, the same day.", "Where to start: your best sellers and who each one is for."),
                ("Site, two days later.", "The brand story, for people still deciding whether to trust you.")],
         then="Each person gets these at most once every few weeks, and never while a cart email is running."),

    dict(key="campaign", c=2, r=7, hub=True, kind="Destination", note="every month", label="Campaigns", to="",
         when="a flow finishes. Everyone lands here.",
         steps=[("A monthly calendar.", "Planned around your launches, your story and the season."),
                ("Sent to people who are listening.", "Engaged segments and not the whole list, which protects your inbox placement."),
                ("A version for buyers and subscribers.", "Nobody is sold what they already have."),
                ("Results feed back in.", "What your list responds to shapes next month and the flows above.")],
         then="Flows and campaigns are timed so nobody gets both on the same day."),
]

def esc(text):
    return html.escape(text, quote=False)

def node(s):
    cls = "journey-node journey-hub" if s.get("hub") else "journey-node"
    to = f' data-to="{s["to"]}"' if s["to"] else ""
    tag = "ol" if s.get("numbered", True) else "ul"
    items = "".join(f"<li><b>{esc(lead)}</b> {esc(text)}</li>" for lead, text in s["steps"])
    return (f'          <li class="{cls}" data-node="{s["key"]}"{to} style="--c: {s["c"]}; --r: {s["r"]}">'
            f'<button class="journey-trigger" type="button" aria-expanded="false">'
            f'<span class="journey-dot" aria-hidden="true"></span>'
            f'<span><small>{esc(s["kind"])} <i>{esc(s["note"])}</i></small><b>{esc(s["label"])}</b></span>'
            f'<span class="journey-more" aria-hidden="true"></span></button>'
            f'<div class="journey-detail" hidden>'
            f'<p><b>Starts when</b> {esc(s["when"])}</p><{tag}>{items}</{tag}><p>{esc(s["then"])}</p>'
            f'</div></li>')

def block():
    keys = {s["key"] for s in STEPS}
    assert len(keys) == len(STEPS)
    for s in STEPS:
        for target in s["to"].split():
            assert target in keys, (s["key"], target)
        text = " ".join([s["when"], s["then"]] + [a + b for a, b in s["steps"]])
        assert "—" not in text and "–" not in text, s["key"]
    return ('<div class="journey" data-journey>\n'
            '        <svg class="journey-lines" aria-hidden="true"></svg>\n'
            '        <ol class="journey-grid">\n' + "\n".join(node(s) for s in STEPS) + "\n"
            '        </ol>\n'
            '      </div>')

MD_TITLE = "## It starts with the architecture."
MD_LEDE = ("Before a single email is written, we map the path every customer takes: bought once, not bought yet, "
           "or subscribed. Each step is an automated email sequence that starts and stops by itself.")

def markdown():
    """The same map as text, for process.md and the process page inside llms-full.txt."""
    by_key = {s["key"]: s for s in STEPS}
    out = [MD_TITLE, "", MD_LEDE, ""]
    for s in STEPS:
        out += [f"### {s['label']} ({s['kind'].lower()}, {s['note']})", "", f"Starts when {s['when']}", ""]
        for i, (lead, text) in enumerate(s["steps"], 1):
            out.append(f"{i}. **{lead}** {text}" if s.get("numbered", True) else f"- **{lead}** {text}")
        out += ["", s["then"]]
        if s["to"]:
            out.append("Next: " + ", ".join(by_key[k]["label"] for k in s["to"].split()) + ".")
        out.append("")
    return "\n".join(out)

# In both text files the map sits right before this heading of the process page.
MD_FILES = {"process.md": "## Your first 60 days\n", "llms-full.txt": "## Your first 60 days\n"}

def write_markdown():
    new = markdown()
    for name, anchor in MD_FILES.items():
        path = ROOT / name
        text = path.read_text()
        if MD_TITLE in text:
            start = text.index(MD_TITLE)
            text = text[:start] + text[text.index(anchor, start):]
        assert text.count(anchor) == 1, (name, text.count(anchor))
        path.write_text(text.replace(anchor, new + "\n" + anchor))
        print(f"{name}: journey text written")

if __name__ == "__main__":
    new = block()
    for name in PAGES:
        path = ROOT / name
        text = path.read_text()
        found = re.findall(r'<div class="journey" data-journey>.*?</ol>\s*</div>', text, flags=re.S)
        assert len(found) == 1, (name, len(found))
        path.write_text(text.replace(found[0], new))
        print(f"{name}: journey map written ({len(STEPS)} steps)")
    write_markdown()
