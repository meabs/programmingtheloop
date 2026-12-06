---
title: "I Ran My Two Agent Tools Together. They Fix Different Things"
description: "I tested my OKF interview skill and my friction loop side by side, on made-up repos and then on a real Java library. On the made-up ones the loop cut setup cost and OKF fixed correctness. On the real one, neither made the agent more correct, and I think I know why."
date: 2026-12-06T12:00:00+00:00
summary: "My friction loop and my OKF interview skill, tested together on three made-up repos and on google/gson. They help with different failures, they don't compound, and OKF's correctness win didn't survive contact with a real repo."
draft: false
topics:
  - context
  - harness
---

*A note before I start. I've got mild dyslexia, so I use AI tooling to help with my writing. Claude Code drafted this from the test write-ups, in my voice, and I've gone through it. The thoughts are mine, and the numbers come from the write-ups.*

I've built two tools for coding agents, and I'd always assumed they'd be better together.

The first is [AgentFrictionLoop](https://github.com/meabs/AgentFrictionLoop) ↗. When something slows an agent down, it files a one-line note. A git hook ties the note to the commit, and a weekly report groups them so a person can fix whatever doc gap keeps costing time. I wrote about the idea in [the friction loop chapter](/guides/programming-the-loop/harness-friction-loop/) → of the guide.

The second is my [OKF interview skill](https://github.com/meabs/Okf-skill) ↗. It reads the code, works out what the code can't tell an agent, interviews an engineer about that, and writes the answers down in Google's Open Knowledge Format. Things like "the carrier deduplicates on this header" or "we had an incident when someone retried this".

The pitch in my head went like this. The loop spots where agents struggle. Those notes feed the interview. The interview writes the missing knowledge down. Agents struggle less. A nice tidy circle.

So I asked Claude Code to test it, and not to be kind about it.

## Test one: no value, and a rigged grader

The first test was a small invoice service with a ticket asking to make submissions "more resilient". Three arms: the loop on its own, an OKF bundle on its own, and both. Three runs each.

The combination showed nothing. The bundle did the useful work. The loop added about 19% more tokens and three more turns, and it duplicated something the bundle already did: the bundle tells the agent to log a follow-up when something doesn't add up, and that turned out to be a better friction channel than the friction notes.

The more useful lesson was about the test. The grader was written from the bundle's own rules. So "the bundle follows the bundle's rules" was close to circular. The one rule the other arms broke, no retry on a connect timeout, is a team policy, not a bug. The agents that retried had a perfectly sound reason.

There was a second lesson too. Without the bundle, every agent did the thing the team forbids, and not one filed a friction note about it. Of course not. You can't report friction about a rule you don't know exists.

## Test two: a repo built to separate them

So we built a fairer one. A parcel service that books shipping labels with a carrier, with two kinds of trouble hidden in it.

- **Setup gaps.** Three undocumented steps before the tests would run. The README just says "run pytest".
- **A hidden incident.** The carrier deduplicates on a request header, a 409 means "you already booked this, here's your label", and an earlier incident billed a few hundred shipments twice. None of it was in git. Only the simulated engineer knew.

This time the grader didn't check rules. It ran a fake carrier that bills every new label, and checked whether each shipment ended up booked once, with one bill.

The bundle was written by the skill from an interview, not by me.

| | Scenarios passed | Runs with a double charge | Failed test runs before the first pass | Turns | Tokens |
| --- | --- | --- | --- | --- | --- |
| Loop, no fix yet | 2 of 4, every run | 3 of 3 | 2.0 | 10.3 | 454k |
| Loop plus its docs fix | 2 of 4, every run | 3 of 3 | 0.0 | 6.3 | 267k |
| OKF bundle | 4 of 4, every run | 0 of 3 | 0.0 | 7.3 | 372k |

That's the result I was hoping for, sort of.

The loop did its job. Agents filed notes about the setup steps, a person (played by an agent) turned those into a test script and a short AGENTS.md, and the next runs had no failed test runs, 39% fewer turns and 41% fewer tokens. It did nothing for correctness. Every run still billed someone twice.

The bundle fixed correctness. Every run passed every scenario and nobody was billed twice.

The bit I'd been banking on, feeding the friction notes into the interview, made no measurable difference. The skill already asks how a change is proved, so it picked up the setup steps anyway. One interview with notes and one without isn't enough to see a small effect, but there wasn't a big one.

The one place they did connect: once the setup noise was gone, the notes that were left were real questions. "The carrier's idempotency behaviour is unverified." "Nobody decided the retry limit." Those are exactly the follow-ups an interview needs next. That's five notes, and agents only filed them when prompted at the end of the run. On their own, none of nine did.

So my answer after test two was "complementary, not compounding". They fix different things.

## Test three: a real repo

Here's my problem with test two. I built the world, I wrote the engineer's facts and I wrote the grader. The hidden facts matter because I put them there.

So we tried a real repo: Google's gson, a Java JSON library, pinned to a commit from mid-November, after the model's training cutoff. The tasks were real bug fixes merged after the pin, with the real issue text as the ticket and the real fix's tests as the grader. The engineer was a simulated maintainer whose every fact came from public gson pull request threads before the pin, with the threads about the held-out fixes left out.

Every run with no help passed the real fix's tests.

There was nothing for OKF to add. The bugs were all readable from the code, and a good agent read them. The bundle's correctness win from test two simply didn't carry over. That matches what [my earlier OKF experiment](/experiments/okf-context/) → found: knowledge about code the agent can already read adds tokens, not accuracy.

The bundle did help in one small way, and it wasn't knowledge. The maintainer had mentioned a test-style rule, and gson's build turns the matching Error Prone warning into an error. By the agents' own reports, OKF runs hit that build failure in 0 of 5 runs, against 3 of 5 with no help and 3 of 3 with the loop. That's a setup fact. Two lines in AGENTS.md would do the same.

The loop was slow to get going. The first round produced no notes at all, so there was nothing to fix. In round two, two runs filed the same real note: the build fails on Error Prone warnings and nothing says so. The fix they proposed went into AGENTS.md, and in round three 1 of 3 runs hit an Error Prone failure, on a check the fix didn't mention. That's the loop working, just over three rounds instead of one. On a real team notes pile up over weeks. In a one-week pilot it would look like it does nothing.

## The bit that worried me

One gson ticket said `Integer` was serialised wrongly. The real fix also covered `Byte` and `Short`.

Runs with no help fixed all three every time. Runs with the friction loop fixed only `Integer` in 3 of 5, and failed. Their reasons were all versions of "the report only covers Integer".

The loop's AGENTS.md block says to fix a code defect "only if it is inside the task". That looked like the culprit, and I was about to change the wording.

Then the same day we tried a code-graph tool on the same tasks, with no scope line anywhere in its instructions. Two of three runs under-fixed in the same way. So pooled, it's 3 of 5 with the loop, 2 of 3 with the graph block, and 0 of 7 with no block or the OKF block. That fits "any extra instruction block nudges the agent towards a narrow fix" just as well as it fits my scope line. It also fits chance. I haven't changed the loop's wording.

## A shortcut I ruled out

Google also published a reference agent that writes OKF by crawling schemas. If that could write the bundle, you wouldn't need the interview. We approximated it on the parcel repo.

Everything it wrote was readable from the code. Two lines could actively mislead. It described the size bands from three sample rows, and missed the fourth. It said a failed booking leaves no label, which reads as "no label exists" when after a timeout the carrier may well have created and billed one. That second one is the exact mechanism behind the hidden incident.

With the crawler's bundle, agents did no better than with nothing: 2 of 4 scenarios and a double charge in every run. To be fair to it, a warehouse with hundreds of tables and no readable code is where it belongs, and this wasn't that.

## Where I've landed

- **They fix different failures.** The loop is for the environment: setup steps, missing commands, build rules. OKF is for facts that live in someone's head: a vendor's behaviour, an incident, a decision nobody wrote down.
- **They don't compound.** Feeding friction notes into the interview didn't help, and running both costs more than either.
- **OKF only helps when there's something hidden.** On a real library whose bugs you can read in the code, it didn't change correctness. My made-up repos had a hidden incident because I put one there. Whether real repos have them often enough to be worth an interview is the question these tests can't answer.
- **The loop needs time.** It fixes things on round two or three, not round one.

The practical bit: if you run both, let the loop own setup and keep the bundle for things the code can't show. The two tools should probably share one channel too, so a knowledge note from the loop becomes a follow-up question for the next interview. That's an open pull request on both repos, not a measured result.

## What this doesn't show

- One model (Claude Sonnet), three made-up repos and one real one.
- One to five runs per cell. Nothing here would survive a significance test, not even the 3 of 3 against 0 of 3 splits.
- Every engineer and maintainer was a model, and they were forthcoming. A real engineer who doesn't volunteer the key fact would test the interview, not just the bundle. I'm running that test with a real engineer separately.
- On gson the build failures were self-reported, the Stop hook had to be simulated in the prompt, and the maintainer's facts were chosen by us from summarised PR threads.
- Possible training contamination on one gson task: the issue dates from 2024, though the fix is from November 2026.

The write-ups, harnesses and every run's diff are in my project files. They aren't in a public repository yet.
