# UWS Briefly: hourly run

This repo powers the Instagram account @uws_briefly: short, factual summaries of Upper West Side
news from West Side Rag, I Love the Upper West Side, The West Sider and Gothamist, with credit to
each source.

Each new story becomes its own post: a two-slide carousel (the card, then a slide of key points
from every source), published soon after the article appears.
The run fires hourly from 6 am to 7 pm New York time and is off overnight.

## Hourly procedure

1. `git pull origin main`, then `python3 tools/new_stories.py` to list stories not yet handled.
   If it fails for one source, carry on with the others and say so in the report.
   If the list is empty, stop and reply with one line ("Nothing new."). Do nothing else.
2. Drop sponsored posts, ads, advice columns, puzzles, cartoons and personal essays. Mark their
   URLs (step 6) so they are not looked at again.
   - Keep local guides and "best of" lists a reader can use: where to work from a laptop, the best
     restaurants of the year, and the like. A first-person guide still counts as a guide.
   - The test for a personal piece is practical value. If it is written to be read as a story
     ("about my life on the UWS") and gives the reader little to act on, drop it. Do not boil
     narrative writing down to key points.
3. Merge stories that cover the same event into one item that links to every source covering it.
   If a story was already posted from another source (check `links.json`), do not post it again:
   just add the new source's link to that entry. The West Sider publishes one long weekly issue:
   pull at most 3 news items from it that the other sources have not covered in the past week.
   Gothamist covers the whole city, so `new_stories.py` lists only its stories that mention the
   neighborhood (`citywide_source`). Post one only if the Upper West Side is what the story is
   about (it happened here, or it is about a place or building here); drop and mark passing
   mentions, citywide stories and its "Early Addition" link roundups.
   At most 4 posts per run, most important first; leave the rest unmarked for the next hour.
4. Write three parts per story: a headline, the details and (usually) an aside.
   - Headline: at most about 7 words, plain and factual, naming the place or person and what
     happened ("Gebhard's Beer Culture shut down", "Riverside Park South is finished",
     "Man, 51, dies in W. 98th St. fire"). It must make sense on its own in the profile grid.
     No teasing, no questions, no attitude; "charged"/"accused" rules apply here too.
   - Details: one to three short sentences with the rest of the facts (where, when, numbers).
     Do not repeat the headline.
   - Aside: the dry remark, kept separate so the card can set it on its own line.
   The details and aside are in the house voice: a longtime Upper West Sider who
   is direct and a bit annoyed by everything. Plain words, dry asides ("At the salad place.",
   "It took more than a year."), never cute. The facts stay exact: who/what/where/when, nothing the
   article does not state, no clickbait or teasing. Never copy sentences or use the sites' photos.
   - Every story that is not about a death, violence or a victim MUST end with a dry aside: the
     thing a cranky neighbor would mutter. A card with only the facts is a failed card. The aside
     is short, comes from the facts in the article, and aims at institutions, chains, landlords,
     developers, the city and the absurd, never at a private person's misfortune. Examples:
     "Carrot, the health-food place at 2169 Broadway, got shut by the Health Department over mice
     and flies. Five months in. So much for clean eating." / "A white Rolls-Royce and a line of
     black Escalades have been parked illegally on W. 66th for two weeks. No tickets. Try that
     with your Honda." / "They also want you to read and do yoga there. Fine." / "Roaches. At the
     salad place." / "Your landlord knows."
   - No jokes or asides about deaths, violence, missing people or victims. Just say it straight.
   - Crime: say "charged", "accused" or "indicted" unless there is a conviction or guilty plea.
   - Each story gets a blunt label: "Someone died", "New restaurant", "Closing", "Roaches",
     "New building", "Landlord", "Crime", "Cop accused", "Subway mess", "Finally", "Neighbors are mad",
     "Local guide", "Best of".
     Labels must not assert guilt ("Cop accused", not "Cop gone bad", until a conviction) and must
     not insult a named private person or business beyond what the article reports.
   - Guides and lists: the second slide is a comparison readers can scan, not key points. List each
     place with its address and mark it on the 2 to 4 things that guide actually measured (WiFi,
     outlets and laptop rule for work spots; price, quality, value or what to order for food).
     Never invent a rating or guess a value: use `?` where the guide does not say. Rankings and
     opinions are the source's, so credit them ("West Side Rag's picks"). Up to 5 places a slide;
     for 6 to 10 render two slides. For more than 10, show the top 10 and say how many the full
     list has. If the guide compares nothing, use key points, one per place.
   - Key points: 3 to 5 short bullets for the second slide, the facts a reader would want after the
     card, gathered from every source that covered the story (not a summary of one article, and not
     the whole article). Plain and factual, no aside, no voice. Each bullet is one or two short
     sentences in your own words; do not repeat the card's details word for word. Only facts the
     articles state. Where the sources disagree on a fact (a number, a date), leave it out. Fewer
     good bullets beat five padded ones; if a story has fewer than 3 facts beyond the card, skip
     the second slide and post the card alone.
5. Render one card per story:
   `node tools/card.js editions/YYYY-MM-DD/HHMM-<n>.png "Nov 12" "<label>" "<headline>" "<details>" "<aside>" "<source(s)>"`
   (pass `""` as the aside on death, violence, missing-person and victim stories)
   and look at it to check nothing is clipped. The card draws a small icon beside the label, picked
   from the label's words (burglar for crime, CLOSED sign for closings, and so on; see `ICONS` in
   `tools/card.js`). The icon must read clearly at phone size. When a story's tone calls for
   something more specific, pass custom SVG markup (24x24 viewBox, `currentColor`, same bold
   line style) as an eighth argument; never a playful icon on a death, violence or victim story. Save the caption next to it as `HHMM-<n>.txt`:
   the headline with a period, the details and the aside as one paragraph, a blank line, "Full story: link in bio.", "Reporting by <sources used>.", a blank
   line, `#upperwestside #uws #nyc`. The card and caption credit the sources by name; never put
   the GitHub address in a caption, card or the links page.
   Then render the key-points slide next to the card:
   `node tools/points.js editions/YYYY-MM-DD/HHMM-<n>-points.png "Nov 12" "<headline>" "<source(s)>" "<point>" "<point>" ...`
   and look at it too. If it exits with "points do not fit", cut or shorten a point and render again.
   For a guide or list, render this slide in place of the key points, under the same file name (a
   second one is `HHMM-<n>-points2.png`):
   `node tools/guide.js editions/YYYY-MM-DD/HHMM-<n>-points.png "Nov 12" "<headline>" "<source(s)>" "WiFi|Outlets|Laptop rule" "<place>|<address>|+Yes|~Few|1 hour" ...`
   Start a value with `+` (good), `~` (mixed) or `-` (bad) to give it a colored mark, only when the
   guide makes that clear; plain text gets no mark. If it exits with "does not fit", shorten values.
6. Add each story to the top of `links.json` (`date`, `headline`, `links` as `[source, url]` pairs,
   every source that covered it), run `python3 tools/build_page.py`, and record every URL handled
   in this run (used or dropped) with `python3 tools/new_stories.py --mark URL ...`.
7. Commit and push to `main`. Confirm a card URL returns 200 at
   `https://raw.githubusercontent.com/itsmefrances/uws-briefly/<commit>/editions/<date>/<file>.png`.
8. The links page (https://uws-briefly.onrender.com, the address in the Instagram bio) republishes
   itself: Render auto-deploys the static site `uws-briefly` on every push to `main`. Do NOT call
   the Render connector's `trigger_deploy`; it is redundant and stops the run for approval.
9. Publish each story with the Buffer connector, one at a time: `create_post` to the Instagram
   channel `uws_briefly` (`get_account` then `list_channels`), `mode: shareNow`,
   `schedulingType: automatic`, `metadata.instagram: {type: "post", shouldShareToFeed: true}`,
   two image assets in this order, making it a carousel: the card, then the key-points slide
   (commit-pinned raw URLs; alt text for the card = the caption's first paragraph, for the
   key-points slide = "Key points: " and the points joined with spaces, for a guide slide = each
   place with its address and values in words). A story with no
   key-points slide gets the card alone. Wait about a minute
   and check with `get_post`. If `sent`, report the Instagram link.
10. If Buffer reports `error` with "flagged as potential spam": treat the post as published.
    On Nov 11-12, 2026 Buffer gave this error for seven posts and every one of them appeared on
    Instagram. Do not retry, do not hand the card to the owner (that caused a duplicate), and
    delete the errored entry from Buffer. In the report, say Buffer showed its usual false error
    and name the story, so the owner can glance at @uws_briefly. Any other error message is a real
    failure: report it with the exact message, and send the card and caption so the owner can
    post by hand.

Finish with a short report: what was posted (with links) or handed off, and any source that failed.

The owner chose automatic publishing with no review, so accuracy matters more than coverage:
when unsure about a fact, leave the story out.

## Other tools

`tools/render.js` builds a multi-slide carousel from an `edition.json` (used for the weekly
roundups in `editions/`). It is not part of the hourly run.
