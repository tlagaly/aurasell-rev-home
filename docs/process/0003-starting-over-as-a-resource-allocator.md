# 0003. Starting over as a resource allocator

Dec 16, 2026

## Intent

Tyler reviewed version 1 live and rejected it: it reused too many of Aurasell's current patterns, looked stale, was hard to scan, and had no focal point. The goal of this round was to find a direction with one clear focal point, and a reason for being that isn't "a better dashboard."

## Direction from Tyler

- Start over. A card grid with a brief on top is still a dashboard.
- Hold to the original brief: the leader home is a new surface, so be ambitious and don't be bound by what exists.
- Ground the next round in the persona: what their day is like, what they prioritize, and how they multiply their impact.
- The organizing idea: the VP is a resource allocator. They spend their time, title and authority where what they offer matches the opportunity, and step in to unblock their team when needed. They don't need the detail. They need to know where to spend themselves.
- Feature "resource allocator" as a defining decision in the walkthrough.
- Make the action UX human-in-the-loop: the data has to be trustworthy, and acting can't be a one-click accept or a yes/no prompt.

## AI's role

- Mocked up three directions as static pages, all showing the same moment (week 11, $3.6M to go) so they could be compared fairly: A, the note (a chief-of-staff sentence and three moves); B, the arc (the quarter as one trajectory with two landing cones); C, one at a time (a triage flow).
- Recommended a hybrid, B as the frame with the moves below it. Tyler chose it.
- Rebuilt the home around it in one PR: the arc band, "Where to spend yourself" with moves tagged by the resource they spend (your title, your authority, unblock), "Your people" for where the team is stuck, and the shaping step.
- Rewrote the story steps and design notes to match. The deal view no longer approves in place. It links to the move.

![The three directions](img/direction-b-arc.png)

## The human-in-the-loop step

The shaping step replaces "approve and send" with four parts:

1. **Check what I assumed.** Each move lists the claims behind it, each with a source. The AI flags its own weak evidence ("budget is approved" came only from the champion). Each claim gets Right, Not sure, or Wrong. Wrong asks for a one-line correction, which is kept with the decision.
2. **Shape the move.** The VP's judgment is in the choices: how much discount and for what, who joins the call, what the GC can offer. Each choice says what it costs ("above your usual limit").
3. **Read the draft.** It's rewritten as they shape the move, and they can edit it by hand. It goes through the manager by default.
4. **One line on why.** It's required, kept with the deal, and checked against the outcome six days later.

If any claim is marked Not sure, the main action changes to "Ask Marcus first," so the move becomes a question to the rep before anything reaches a buyer. Nothing can be sent until every claim has been checked.

![Shaping a move](img/shape-the-move.png)

## Guardrails that caught something

- **Evidence from the future.** The first build offered the Halden move on Feb 8, citing redlines from Feb 17 to Feb 25. Each move now has a `from` day, the first day its evidence exists, and a unit test covers it.
- **Accessibility.** The principles page grew long enough to scroll, and axe flagged the scroller as unreachable by keyboard. It's now a focusable region.
- **Invented details in the mockups.** A few dates and quotes were placeholders. They were checked against the event logs before going into code.

## Decision and tradeoff

- **Chosen:** the home is a resource allocator, framed by the quarter as one arc. It shows where Maya's time, title and authority change an outcome, and where their people are stuck. Detail is one click away.
- **Given up:** the always-visible data health card, the standalone trajectory chart and the decision queue card. Each was folded into the arc or the moves.
- **Cost:** shaping takes about a minute instead of one click. That's on purpose. That minute is what keeps the data honest, and it's the bet to test first (see the release page).

## Evidence

- PR: feat(home): rebuild the home as a resource allocator
- Screens: `img/resource-allocator-home.png`, `img/shape-the-move.png`, `img/direction-*.png`

## Copy pass, same night

Tyler's direction on the copy: say less, say it whole, and make it easy to recall. Cut the repeated "your", and replace clipped fragments with complete lines.

What changed:

- The headline is one sentence with a number in it: "Landing at $13.0M. Three moves get it to $14.1M."
- Each phase gets a two or three word cue instead of a question: Learn and refill, Find what changed, Help land it, Tell the story.
- The three kinds of move are verbs you can remember: Open a door (their title), Make the call (their authority), Clear the path (unblock).
- The move workspace reads as three plain questions: Is this right? Choose how. Why it matters.
- Fragments with dots between them became short sentences ("Diego's deal on Priya's team. Closes Mar 29.").
- "Your" only stays where it is actually about Maya.

## Beyond cards: the road

Tyler's direction: move past widgets and cards to a view built on the VP's own mental model, one that tracks how they manage their team while forecasting and laying the road ahead.

- **AI's role.** Mocked two models as static images first (the road, and the team around them) rather than building both. Tyler picked the road on a decision card.
- **What changed.** The cards under the arc became one surface: a lane per manager, deals placed by close date, the finish line at Mar 31, Q2 in view. Moves glow and open in place. Gaps sit "off the road" with a person to ask. See ADR 0005.
- **Guardrails.** The axe check caught low-contrast tick labels on the dark road. A unit test pins the layout so dots on the same day don't stack.

## One place to start

Tyler kept the road as the picture but flagged two problems: the pieces felt disparate, and the page didn't say what to do first. The fix ties them together with one numbered line under the headline: "Start here", then the moves as 1, 2, 3. The same numbers sit on the glowing dots on the road, and picking one opens it there. With no move to make, the line points at the one thing the phase says to look at first. Persona-agent tests are running in parallel and may change this.

## The persona panel's first pass

A panel of four simulated users (seasoned VP, first-time VP, front-line manager, CRO) tried the road. Nobody could say what to do first. What changed:

- The headline is the brief: where it lands, then "Start here: Halden, one call between the lawyers, worth $540K, the biggest of the three." The moves are numbered 1 to 3 and carry the same numbers on the road.
- The number is defensible. It's labeled as the AI forecast, the parts are rounded before they're added so they sum as written, and it shows a range and the $2.4M of quiet commit it counts.
- Risk glows too. Quiet commit is an amber ring on the road, totaled per lane, and named as the biggest risk under the headline with an ask for the managers.
- Deals that slipped out of the quarter (Kestrel) sit past the finish line instead of vanishing.
- The "what changed" list now adds up to the brief's total.
- The whole home is one night surface. The purple outline strokes are gone: Tyler identified them as an artifact of the demo video, not part of the product.

## One surface, no cards

Tyler's next direction: unify the page so it reads as one view, not an interface full of cards. The pieces were already on one night surface, but each still had its own box, title bar and padding, so the eye read a grid of widgets before it read the quarter.

- The boxes are gone. Each section is a hairline and a small label on the same canvas, the way a printed briefing is laid out, so the road and the reading below it feel like one page.
- Under the road sits a single band: the brief on the left, what changed or what's being drafted in the middle, and who's calling what with the moves in motion on the right. Ask lives in that band too.
- Movement since the last forecast call now shows on the road itself as an up or down arrow on a deal, so "what changed" is visible without reading a list.
- After quarter end the calls show to the nearest $10K, so a $13.05M call and a $13.04M result don't both read as $13.0M.

![The home as one surface](img/one-surface.png)

## Coaching and the next quarter

Grading the home against the VP's jobs, two were thin: growing the managers, and laying the road ahead. Both now live on the road instead of in new panels.

- Each lane shows the manager's last four calls as dots above or below a line, with a plain read: getting closer, holding steady, swinging both ways, or climbing. The one manager whose calls run high and keep climbing gets an offer of time "off the road": walk the commit together before Thursday, a second pair of eyes, not a correction. No ranking, no leaderboard.
- Past the finish line, each lane's Q2 pipeline has a small bar against what it should carry into Apr 1, with a tick for where it should be today. Behind pace turns amber. The benchmark is fictional and stated in code.

![Coaching and Q2 on the road](img/coach-and-q2.png)

## Disagreement lives on the deal

Tyler flagged "Where the calls disagree" as disconnected, a list hanging under the changes. Those deals were already on the road, so the list is gone and the disagreement is marked where the deal sits: a half-filled dot, the rep's commit on one side and the AI's doubt on the other. On a move it's a small badge. The reason is one click away in the deal view, and the brief still names the one that matters most.

## Shaping a move beside the road

Clicking a move used to open the workspace under all the lanes. Tyler flagged it as disconnected, a problem that grows with a bigger team and a taller road. Now it opens in a panel beside the road. The road narrows but stays in view, the chosen deal stays ringed and scrolls into view, and picking another move swaps the panel in place. Escape or Close puts the road back to full width. In the story, where the rail takes the left side, the panel slides over instead.

![The move panel beside the road](img/move-panel.png)

## Ask, back in the page

Tyler flagged Ask as hidden at the bottom of the page. A first try pinned it as a floating bar, but it blended in, its width fought the layout, and the app already has a universal Ask Aurasell chat, so a second chat competed with it. The useful part was never the input box. It was the questions written from Maya's own numbers. So the questions now sit in the page, right above the road, as three tiles under "Worth asking today", each with its confidence. An answer opens in the side panel, the same place a move does, with what it can't see and its sources. A typed question hands off to Ask Aurasell instead of starting a second chat.

## One block for today

Tyler flagged the morning brief as buried at the bottom. A first fix put it beside the arc, under the number, but that made the top lopsided, and it still sat apart from "Worth asking today". Both answer the same question: what needs me today? So they're now one block, right under the arc and above the road, with one header. The brief is on the left, three lines with the rest one tap away. The questions worth asking are on the right as a short list, with the box to ask Aurasell anything under them. Answers still open beside the road. Closed loops ("You acted on Halden six days ago...") lead the brief late in the quarter, so a decision paying off is never behind the toggle.

![Today: the brief and the questions worth asking in one block](img/today.png)

## Cards, sparingly

With the page on one canvas, Tyler brought cards back, but only where they group things that answer one question. "Today" is a card: the brief and the questions worth asking. Under the road, what changed since the last call and who's calling what share one card, split by a hairline, since both are about how far to trust the number. Everything else (the arc, the road, the off-road notes) stays on the open canvas. The rule went from "no boxes" to "a box means these belong together."

![Today and the calls band as the only two cards](img/cards-sparingly.png)

Tyler then flagged the calls card for wasted space: the change list ran tall with two-line rows, and "Who's calling what" ended halfway. The list became a bridge from the last call's commit to today's, one thin bar per change, labels inline and the reason in a tooltip. The calls side got a little more air and one plain takeaway: corrected for track record, where the four calls really land. Both halves now end together.

![The bridge beside the calls](img/bridge.png)

Last, Tyler split both pairs into their own cards: the morning brief and Worth asking side by side, and the bridge beside who's calling what. Four cards, two rows, everything else still on the canvas. After quarter end, how close each call was moved under who's calling what, so the CRO draft and the calls end together.

Then the brief and Worth asking stacked, both full width: the brief on top, the three questions side by side under it.

## Back in the Aurasell family

With the layout settled, Tyler asked to align the visuals with the app itself. The home kept its structure (the arc, the road, four cards, the side panel) and took the app's look: the light canvas, white cards with a hairline and a soft shadow, one sans typeface with bold page headlines, the navy icon rail with the app's own sections, the violet AI voice, and the Ask Aurasell button in its usual top-right spot (it jumps to the ask box). The night palette is gone; deals on the road are violet when the AI says commit and amber when they've gone quiet. No purple outlines.

![The home in the Aurasell look](img/aurasell-look.png)

## Auditing against the jobs

Tyler asked for a last audit: how well does this serve the jobs a VP hires a home for? The persona panel ran again on the Aurasell-look build and graded five jobs. Spending their time scored best. The number and the story up scored worst, for reasons the code confirmed: Maya's own call was missing, the moves glowed like they were part of the forecast, "quiet" meant 17 days in one place and 30 in another, and the CRO draft called a 13% miss "in line" with a usual 18%.

Six small fixes went in before the link went out:

- **Maya's call, with a range.** The header shows Maya's call and where the four calls likely land once each is corrected for its track record.
- **Moves are upside, not forecast.** "Could add $1.0M" sits outside the call, and the headline says when quiet commit outweighs it.
- **The bridge stays in close week.** The change list is most useful when the stakes are highest.
- **Managers first, by default.** A move holds for the manager unless Maya unchecks it, and asking a rep goes through their manager.
- **Labels that say what they measure.** Track records name their window (week-6 calls vs closed, last four quarters), and drifting calls show in amber, not green.
- **One quiet rule.** Quiet means no buyer reply in a month, everywhere. The close-week brief leads with it.

![The home after the audit fixes](img/audit-fixes.png)

## Back to night

Tyler set two fixes. Maya's call had turned into a paragraph, and the header text left dead space under the headline. Maya's call is now a picture: one line from downside to plan, with a band for where the four calls likely land, a diamond for Maya's call, a dot for the AI, amber for quiet commit and a dashed run for what the moves could add. The sentences moved into the tooltip. Start here moved up beside the number, so the top has no hole in it.

Tyler then tested the app's Focus Mode language: a night sky behind white panels. It was too loud, and the top didn't work boxed in a card, so Tyler took the home back to the original night scheme: the arc open on the canvas, the road open below it, dark cards only for Today and the calls. The app's nav, Ask Aurasell button and one sans typeface stayed. The lesson: matching the app's chrome matters more than matching its page color.

![Back on the night surface](img/back-to-night.png)

## A rail for what needs Maya

Tyler added a right-side panel: what needs Maya's attention, and an overall read on pipeline, progress and data integrity. The rail now holds both. "Needs you" is one numbered list in priority order: quiet commit first, then the moves, then the people who are stuck (Product, RevOps, coaching). Each item has one action. Under it, "Quarter health" gives three reads (progress, pipeline, data integrity), each with a plain status and a "Built from" line that says what went into it and what it can't see. No single black-box score.

A move or an answer opens in the same spot and closing it brings the rail back, so there's never more than one right panel. Start here and Off the road moved into the rail, which left the top of the page to the headline and the number.

![The Needs you rail beside the home](img/right-rail.png)

## A louder quarter

Tyler cut the Story / Notes / Explore switch from the header: the prototype should read as a product, not a demo. Story and notes still exist for the walkthrough (the cover links to the story, the story's last page opens the notes, and notes have their own "Hide design notes" button), but nothing in the app chrome advertises them.

Tyler also wanted the quarter timeline to carry more weight. A first pass made it louder (bold labels, the current phase in a pill), and Tyler rejected it. What worked was separation, not volume: the original labels, with the track split into one segment per phase and a gap between, like the stage bar on an Aurasell deal. Each phase fills on its own as the quarter moves through it.

![The quarter timeline as separate stages](img/timeline.png)

## The call, on the arc

The range bar under the number floated on its own, and with Start here gone the headline looked bare. Maya's call now lives where the arc ends: a short band at Mar 31 for where the four calls likely land, a diamond for Maya's call, and an amber tick for the commit that has gone quiet, all labeled beside "as it stands" and "with the moves". The number above keeps one quiet line: Maya's call and plan. Under the headline, one line says what to do about it ("Find out what's real in the quiet commit first. Then three deals need you.").

![The likely range and Maya's call at the end of the arc](img/call-on-the-arc.png)

## A zoom on Mar 31

Putting the call on the arc's last pixel crushed everything together: the calls sit within a couple of million of each other on a $16M scale. Quarter end now gets its own zone to the right of the arc, on its own zoomed scale. The likely band is tall enough to read, and plan, the moves, the AI forecast, Maya's call and the quiet commit each sit at their real height, labeled with leader lines. A dotted connector runs from the arc's end into the zone, so it reads as a zoom, not a second chart.

The same round, the brief and Worth asking became one card again (stacked, a hairline between), and every brief line now leads with its fact in bold behind a short tag ("Since Thursday", "AI disagrees", "Gone quiet"). Scan the bold and you have the brief. The rail's numbers sit inline with each item's tag, so the copy runs to the card edge.

![Mar 31, zoomed](img/landing-zone.png)

## One chart, with controls

Tyler judged that the zoomed Mar 31 zone wasn't communicating, and asked for one chart with filters. So the zone is gone and the answer lives on the arc itself. From today to Mar 31 a cone opens from closed won onto the likely range: what still has to close, and where it probably lands. The AI forecast and Maya's call run on as dotted lines to their own numbers. The commit that has gone quiet sits as an amber slice at the top of the range, and Maya's moves are a dashed line bending above it. Every endpoint is labeled at the right edge, so nothing needs a legend. The old dashed line from closed won straight to the forecast is gone; it read as a promise that deals would close at an even pace.

Chips above the chart turn each series on and off (closed won, AI, Maya's calls, the managers', the reps'), and a switch narrows the whole chart to one manager's team, with that team's share of plan, range, quiet commit and moves. A VP can now ask "is this Rosa's problem or everyone's?" without leaving the home.

![One chart, with controls](img/chart-overlay.png)

## Faces and logos

Tyler's direction: companies as pills with small logos, and avatars for the team. Every company is fictional, so each gets a generated mark: a rounded square in one of eight muted colors with a simple shape, picked from a hash of the name so an account looks the same in the brief, on the road, in the bridge, in Needs you and in the move panel. People get initials avatars from the same palette. On the road the logo sits only on the deals that need Maya, so the lanes stay quiet.

![Faces and logos](img/pills-avatars.png)

## One header over everything

Tyler's direction: the global header runs the full width, over the right rail. The rail and the move panel now live inside the app frame, under the header, so the greeting and the quarter timeline read as the top of the whole page and the rail reads as part of it rather than a separate column.

![One header over everything](img/header-over-rail.png)

## Bringing the story up to date

After two days of changes the story and the design notes described a home that no longer existed: two cones, dashed quiet deals, "off the road" gaps, questions "under the road". Tyler called for a pass so the content is correct, the flow is linear and the interactions are polished.

- The Monday chapter now follows the page from top to bottom: the arc, the brief under it, Brightwater (flagged in the brief), the calls card, then the rail.
- The rail is hidden in the story for room, so the two steps that need it (trust, and the road) bring it back.
- Steps near the top of the page scroll to the top, so the headline stays in view.
- Notes rewritten for the number, the chart, quarter health and the road, plus a new note for the "Needs you" list.

## A presenter layer that doesn't pretend to be product

The Story/Notes/Explore toggle came out of the header because it looked like Aurasell UI. Tyler still needed a way in and out of presentation mode, so Tyler brought it back as a presenter layer instead: a small yellow sticky-note bar, monospace, dashed edge, labeled "Presenter, not in the product". It floats bottom left (bottom center is where the product's toasts live), folds down to a tab, and the note markers in Notes mode now share its yellow so everything on the presenter layer reads as one thing on top of the product.

![A presenter layer](img/presenter-bar.png)

## Notes in reading order, and a focused view

Tyler flagged two things. The note markers jumped around (7, 3, 4, 6, 1, 25) and sat on top of the text they described. They're now numbered in the order the page reads, counting every note on the page so a number never changes on scroll, and each marker sits in the gutter just left of its section.

Tyler also wanted the option of a focused view, like the core product's Focus Mode. A Focus button beside Ask Aurasell swaps the home for a night sky with three bright panels: where the quarter lands, the brief with the questions worth asking, and the numbered list of what needs the VP with quarter health. The arc, the road and the calls are one click away. It's opt-in and linkable (`view=focus`); the full home stays the default.

## One health score, and the drum beat at the top

Tyler wanted a more complete health score at the top of the rail, and the quarter's drum beat made clear: a VP's motives shift through the quarter, so the page should say where their head belongs on any given day.

The top of the rail now starts with the drum beat: four short segments with the current phase lit, then the mindset in one bold line and one plain one (Build the base. Trust the number. Spend yourself. Tell the story.). Under it, one health score in a ring, built from four parts the VP can check: progress, pipeline, data and calls. What counts most shifts with the phase. Pipeline leads at the start, data and calls mid-quarter, progress in close week, and the honesty of the calls once it's over. Each part shows its weight, so the score is never a black box, and the detailed reads with their sources sit below Needs you as "Behind the score". The weights are a fictional, stated model in `src/data/health.ts`.
