# Test protocol

Every persona runs the same tests, in this order, and answers in the format at the bottom. Stay in character the whole time. React the way you would on a real Monday, not the way a design reviewer would.

## Rules for the persona

1. Look at only the screenshot each test names. Don't peek ahead.
2. Say what you actually see and think, including "I don't know what this is." Confusion is the most useful data.
3. Never guess what the designer meant. If a thing needs explaining, that is a finding.
4. Quote the exact words on screen when they help or hurt you.
5. Don't propose a full redesign. Say what you needed and didn't get. One concrete fix per finding is welcome.
6. Rate your confidence honestly. A 2 is fine.

## Test 1. Five-second glance

Screenshot: the `-glance.png` named in the run. Look once, the way you would between meetings, then look away and answer from memory:

- What is this page for?
- How is the quarter going, in your own words?
- What is the first thing you would do? Where would you click?
- What did your eye land on first, second, third?
- What, if anything, made you stop and wonder what it meant?

## Test 2. Task tests

For each task the run lists, use the screenshots named for it. Walk through it step by step:

- Where you look first, and what you're trying to find.
- Each step you'd take, and what you expect to happen.
- Where you get stuck, slow down, or stop trusting the screen.
- Whether you could finish the task from this page. Yes, partly, or no.
- Confidence that you did the right thing, 1 to 5.

## Answer format

```
## <Persona name>, <role>

### Glance
- Page is for: ...
- Quarter in my words: ...
- First thing I'd do: ...
- Eye path: 1) ... 2) ... 3) ...
- Stopped me: ...

### Task: <name>
- Path: ...
- Stuck at: ...
- Finished: yes / partly / no
- Confidence: n/5

### Findings
| # | What confused or blocked me | Where on screen | Severity (blocker / major / minor) | What I needed instead |

### One thing to keep
<the one part that worked for you and why>
```
