---
title: "I Ran My Two Agent Tools Together. They Fix Different Things"
description: "I tested my OKF interview skill and my friction loop side by side, on made-up repos and then on a real Java library. On the made-up ones the loop cut setup cost and OKF fixed correctness. On the real one, neither made the agent more correct."
date: 2026-12-06T12:00:00+00:00
summary: "My friction loop and my OKF interview skill, tested together on made-up repos and on google/gson. They help with different failures, they don't add up to more than that, and OKF's correctness win didn't survive a real repo."
draft: false
topics:
  - context
  - harness
---

*A note before I start. I've got mild dyslexia, so I use AI tooling to help with my writing. Claude Code drafted this from the test write-ups, in my voice, and I've gone through it. The thoughts are mine, and the numbers come from the write-ups.*

I've built two tools for coding agents, and I'd always assumed they'd work better as a pair than apart.

[AgentFrictionLoop](https://github.com/meabs/AgentFrictionLoop) ↗ gets an agent to file a one-line note whenever something slows it down; a git hook ties the note to the commit, and a weekly report groups them so somebody can fix whichever doc gap keeps costing time. There's a whole [chapter on it in the guide](/guides/programming-the-loop/harness-friction-loop/) →.

My [OKF interview skill](https://github.com/meabs/Okf-skill) ↗ does something quite different. It reads the code, works out what the code can't tell an agent, and then interviews an engineer about exactly that, writing the answers down in Google's Open Knowledge Format. The sort of thing it's after is "the carrier deduplicates on this header" or "someone added a retry here once and we billed customers twice".

The theory was that friction notes would show the interview where to dig, the interview would write the missing knowledge down, and agents would stop tripping over it. I asked Claude Code to test that, and to tell me if it was rubbish.

## The first test was rigged, and I rigged it

We started with a small invoice service and a ticket asking for submissions to be "more resilient", which is exactly the kind of vague ask that tempts an agent into retries it shouldn't add. Each tool ran on its own and then both together, three runs per arm.

Together, they showed nothing. The bundle did all the useful work, and adding the loop on top cost about 19% more tokens and three more turns for the same result. Worse, the loop duplicated something the bundle already does, because the bundle tells the agent to log a follow-up when something doesn't add up, and those follow-ups turned out richer than the friction notes.

But the grader had been written from the bundle's own rules, so "agents with the bundle followed the bundle" is close to circular. The one rule the other runs broke (don't retry on a connect timeout) is a team policy rather than a bug, and the agents that retried had sound reasons.

What stuck with me was this: without the bundle, every agent broke that rule and not one filed a friction note about it. You can't report friction about a rule you've never heard of.

## A fairer repo

So we built a parcel service that books shipping labels with a carrier, and hid two different kinds of trouble in it. Three setup steps were undocumented (the README just says "run pytest"), and there was an incident nobody had written down: the carrier deduplicates on a request header, a 409 actually means "you already booked this, here's your label", and an earlier retry change billed a few hundred shipments twice. None of that was in git; only the simulated engineer knew it.

This time the grader didn't look at rules at all. It ran a fake carrier that charges for every new label and checked whether each shipment ended up booked once and billed once. The skill wrote the bundle itself, from an interview.

| | Scenarios passed | Runs with a double charge | Failed test runs before the first pass | Turns | Tokens |
| --- | --- | --- | --- | --- | --- |
| Loop, before any fix | 2 of 4, every run | 3 of 3 | 2.0 | 10.3 | 454k |
| Loop plus its docs fix | 2 of 4, every run | 3 of 3 | 0.0 | 6.3 | 267k |
| OKF bundle | 4 of 4, every run | 0 of 3 | 0.0 | 7.3 | 372k |

The loop did what it's for. Agents filed notes about the setup steps, an agent playing the human turned those into a test script and a short AGENTS.md, and later runs had no failed test runs while using 39% fewer turns and 41% fewer tokens. Every one of them still billed somebody twice, though.

The bundle fixed that: every scenario passed in every run, with no double charges.

Feeding the friction notes into the interview, which was the bit I'd really been banking on, made no measurable difference, because the skill already asks how a change gets proved and picked up the setup steps that way. One interview with notes against one without can't rule out a small effect. It can rule out a big one.

They did connect in one place. Once the setup noise had gone, the notes that agents still filed were real open questions, like "the carrier's idempotency behaviour is unverified" or "nobody's decided the retry limit", which are precisely what the next interview should ask. That's five notes in total, and agents only wrote them when prompted at the end of a run; left alone, none of nine did.

So after two tests my answer was that they're complementary but don't compound.

## Then a real repo

I built that parcel world, wrote the engineer's facts and wrote the grader, so of course the hidden facts mattered: I'd put them there. The obvious next step was a repo I hadn't made.

We used Google's gson, the Java JSON library, pinned to a mid-November commit after the model's training cutoff. The tasks were real bugs fixed after that pin, each ticket was the real issue text, and the grader was the real fix's own tests plus the full suite. A simulated maintainer answered the interview using only facts from public gson pull request threads before the pin, and we left out the threads about the fixes we were testing.

Agents with no help at all passed the real fix's tests every time.

That left OKF nothing to do. These bugs were readable from the code, a decent agent read them, and the bundle's correctness win from the parcel test just didn't carry over. It's the same thing [my earlier OKF experiment](/experiments/okf-context/) → found: telling an agent about code it can already read costs tokens and buys no accuracy.

The bundle did help once, with something that wasn't really knowledge. The maintainer had mentioned a test-style rule, and gson's build turns the matching Error Prone warning into a hard error. By the agents' own reports, OKF runs hit that build failure in 0 of 5 runs, against 3 of 5 with no help and 3 of 3 with the loop; two lines in AGENTS.md would have done the same job.

The loop got there more slowly than I'd like. Round one produced no notes, so there was nothing to fix. In round two, two runs filed the same note (the build fails on Error Prone warnings and nothing says so) and proposed an AGENTS.md fix, and with that fix in place only 1 of 3 round-three runs hit an Error Prone failure, on a check the fix didn't cover. That's the loop working, but across three rounds. A team would pile notes up over weeks; a one-week pilot might conclude it does nothing.

## Integer, and nothing else

One gson ticket said `Integer` was serialised wrongly, and the real fix also covered `Byte` and `Short`. Runs with no help fixed all three every time. Runs with the friction loop fixed only `Integer` in 3 of 5 and failed the real tests, giving reasons along the lines of "the report only covers Integer".

The loop's AGENTS.md block tells the agent to fix a code defect "only if it is inside the task", and I was ready to blame that line and change it.

Later that day we tried a code-graph tool on the same tasks, and its instructions had no scope line anywhere. Two of its three runs under-fixed in exactly the same way. Pooled, that's 3 of 5 with the loop, 2 of 3 with the graph block, and 0 of 7 with no block or the OKF block, which fits "any extra block of instructions nudges agents towards a narrow fix" as well as it fits my wording. It also fits chance. I've left the wording alone.

## Could a crawler skip the interview?

Google's OKF project also has a reference agent that writes bundles by crawling schemas, and if that worked you wouldn't need to interview anybody. We approximated it on the parcel repo.

Everything it wrote could already be read from the code, and two of its lines were actively misleading. It listed the size bands from three sample rows and missed the fourth, and it said a failed booking leaves no label, which is true of the database row and false about the carrier, who may well have created and billed one after a timeout. That's the mechanism behind the hidden incident.

With the crawler's bundle, agents did no better than with nothing at all: 2 of 4 scenarios and a double charge in every run. In fairness, it's built for warehouses with hundreds of tables and no code to read, and this wasn't one.

## Where that leaves me

The loop is for the environment, meaning setup steps and build rules nobody wrote down. OKF is for facts that only live in someone's head, like a vendor's quirk or an old incident. They fix different failures, and running both costs more than either without adding anything I could measure.

OKF only earns its place when something really is hidden. On a real library with bugs you can read in the code, it changed nothing. My made-up repos had a hidden incident because I put one there, and whether real repos hide enough of them to justify an interview is a question these tests can't answer.

If you do run both, let the loop own setup and keep the bundle for whatever the code can't show. I think they should share a channel too, so a knowledge note from the loop becomes a question for the next interview; there are open pull requests for that on both repos, but it's an idea, not a result.

## What this doesn't show

Everything ran on one model (Claude Sonnet), across two made-up repos and one real one, with between one and five runs per cell. Nothing here would pass a significance test, not even the 3 of 3 against 0 of 3 splits.

Every engineer and maintainer was a model, and a helpful one. A real engineer who doesn't volunteer the key fact would test the interview properly, and I'm running that test with a real engineer separately.

On gson the build failures were self-reported, the end-of-run prompt that asks for friction notes had to be pasted into the instructions rather than fired by a hook, and we picked the maintainer's facts ourselves from summarised PR threads. One gson issue dates from 2024, so the model may have seen it in training, although the fix is from November 2026.

The write-ups, harnesses and every run's diff are in my project files. They aren't in a public repository yet.
