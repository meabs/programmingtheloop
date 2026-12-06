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

My [OKF interview skill](https://github.com/meabs/Okf-skill) ↗ does something quite different. It reads the code, works out what the code can't tell an agent, and then interviews an engineer about that gap, writing the answers down in Google's Open Knowledge Format. The sort of thing it's after is "the carrier deduplicates on this header" or "someone added a retry here once and we billed customers twice".

The theory was that friction notes would show the interview where to dig, and the bundle it wrote would stop agents tripping over the same gaps. I asked Claude Code to test that, and to tell me if it was rubbish.

<figure class="guide-figure">
<img src="/guide-images/okf-friction-1-two-loops.png" alt="Two loops side by side. Friction loop: an agent hits something, like a missing setup step or a doc that contradicts the code; fbl-friction files a one-line note; a git hook attaches it to the commit; the weekly report groups notes that recur; a person fixes AGENTS.md or the doc that caused it. In these tests it fixed setup gaps and build rules nobody wrote down. OKF interview skill: scout the code and its git history; interview the engineer about what the code can't tell an agent; write concepts to the bundle with rule, why, applies to and unknowns; the agent finds the concepts for the files it's changing; unanswered questions go to follow-ups for the next interview. In these tests it fixed facts that lived only in the engineer's head, on the made-up repo only. Between them, a dashed box: knowledge notes from the loop become follow-up questions for the next interview, which is open pull requests and not measured." width="1800" height="1000" loading="lazy" />
<figcaption>How each tool works, and the link between them that I haven't measured yet.</figcaption>
</figure>

## I rigged the first test

We started with a small invoice service and a ticket asking for submissions to be "more resilient", the kind of vague ask that tempts an agent into retries it shouldn't add. Each tool ran on its own and then both together, three runs per arm.

Together, they showed nothing. The bundle did all the useful work, and adding the loop on top cost about 19% more tokens and three more turns for the same result. Worse, the loop duplicated something the bundle already does, because the bundle tells the agent to log a follow-up when something doesn't add up, and those follow-ups turned out richer than the friction notes.

But I'd had the grader written from the bundle's own rules, so "agents with the bundle followed the bundle" is close to circular. The one rule the other runs broke (don't retry on a connect timeout) is a team policy rather than a bug, and the agents that retried had sound reasons.

What stuck with me was this: without the bundle, every agent broke that rule and not one filed a friction note about it. You can't report friction about a rule you've never heard of.

## A fairer repo

So we built a parcel service that books shipping labels with a carrier, and hid two different kinds of trouble in it. Nobody had documented three of the setup steps (the README just says "run pytest"), and there was an incident nobody had written down: the carrier deduplicates on a request header, a 409 means "you already booked this, here's your label", and an earlier retry change billed a few hundred shipments twice. None of that was in git; only the simulated engineer knew it.

This time the grader didn't look at rules at all. It ran a fake carrier that charges for every new label and checked whether each shipment ended up booked once and billed once. The skill wrote the bundle itself, from an interview.

| | Scenarios passed | Runs with a double charge | Failed test runs before the first pass | Turns | Tokens |
| --- | --- | --- | --- | --- | --- |
| Loop, before any fix | 2 of 4, every run | 3 of 3 | 2.0 | 10.3 | 454k |
| Loop plus its docs fix | 2 of 4, every run | 3 of 3 | 0.0 | 6.3 | 267k |
| OKF bundle | 4 of 4, every run | 0 of 3 | 0.0 | 7.3 | 372k |

The loop did what it's for. Agents filed notes about the setup steps, an agent playing the human turned those into a test script and a short AGENTS.md, and later runs had no failed test runs while using 39% fewer turns and 41% fewer tokens. Every one of them still billed somebody twice, though.

The bundle fixed that: every scenario passed in every run, with no double charges.

Feeding the friction notes into the interview, which was the bit I'd been banking on, made no measurable difference, because the skill already asks how a change gets proved and picked up the setup steps that way. One interview with notes against one without can't rule out a small effect. It can rule out a big one.

They did connect in one place. Once the setup noise had gone, the notes that agents still filed were real open questions, like "the carrier's idempotency behaviour is unverified" or "nobody's decided the retry limit", which are the questions the next interview should ask. That's five notes in total, and agents only wrote them when prompted at the end of a run; left alone, none of nine did.

So after two tests my answer was that they're complementary but don't compound.

## Then a real repo

I built that parcel world myself, grader included, so of course the hidden facts mattered: I'd put them there. The obvious next step was a repo I hadn't made.

We used Google's gson, the Java JSON library, pinned to a mid-November commit after the model's training cutoff. The tasks were real bugs fixed after that pin; each ticket used the real issue text, and the real fix's own tests did the grading alongside the full suite. A simulated maintainer answered the interview using only facts from public gson pull request threads before the pin, and we left out the threads about the fixes we were testing.

Agents with no help at all passed the real fix's tests every time.

That left OKF nothing to do. These bugs were readable from the code, a decent agent read them, and the bundle's correctness win from the parcel test just didn't carry over. It's the same thing [my earlier OKF experiment](/experiments/okf-context/) → found: telling an agent about code it can already read costs tokens and buys no accuracy.

The bundle did help once, with something that wasn't knowledge at all. The maintainer had mentioned a test-style rule, and gson's build turns the matching Error Prone warning into a hard error. By the agents' own reports, OKF runs hit that build failure in 0 of 5 runs, against 3 of 5 with no help and 3 of 3 with the loop; two lines in AGENTS.md would have done the same job.

The loop got there more slowly than I'd like. Round one produced no notes, so there was nothing to fix. In round two, two runs filed the same note (the build fails on Error Prone warnings and nothing says so) and proposed an AGENTS.md fix, and with that fix in place only 1 of 3 round-three runs hit an Error Prone failure, on a check the fix didn't cover. That's the loop working, but across three rounds. A team would pile notes up over weeks; a one-week pilot might conclude it does nothing.

## Integer, and nothing else

One gson ticket said gson serialised `Integer` wrongly, and the real fix also covered `Byte` and `Short`. Runs with no help fixed all three every time. Runs with the friction loop fixed only `Integer` in 3 of 5 and failed the real tests, giving reasons along the lines of "the report only covers Integer".

The loop's AGENTS.md block tells the agent to fix a code defect "only if it is inside the task", and I was ready to blame that line and change it.

Later that day we tried a code-graph tool on the same tasks, and its instructions had no scope line anywhere. Two of its three runs under-fixed the same way. Pooled, that's 3 of 5 with the loop, 2 of 3 with the graph block, and 0 of 7 with no block or the OKF block, which fits "any extra block of instructions nudges agents towards a narrow fix" as well as it fits my wording. It also fits chance. I've left the wording alone.

## Could a crawler skip the interview?

Google's OKF project also has a reference agent that writes bundles by crawling schemas, and if that worked you wouldn't need to interview anybody. We approximated it on the parcel repo.

Everything it wrote could already be read from the code, and two of its lines were actively misleading. It listed the size bands from three sample rows and missed the fourth, and it said a failed booking leaves no label, which is true of the database row and false about the carrier, who may well have created and billed one after a timeout. That's the mechanism behind the hidden incident.

With the crawler's bundle, agents did no better than with nothing at all: 2 of 4 scenarios and a double charge in every run. In fairness, it's built for warehouses with hundreds of tables and no code to read, and this wasn't one.

## Where that leaves me

<figure class="guide-figure">
<img src="/guide-images/okf-friction-2-where-each-helped.png" alt="Four rows of results. Parcel repo, three undocumented setup steps, mean failed test runs before the first pass: loop before any fix 2.0, loop plus its docs fix 0.0, OKF bundle 0.0. Parcel repo, a double-billing incident only the engineer knew about, runs that billed a shipment twice: loop before any fix 3 of 3, loop plus its docs fix 3 of 3, OKF bundle 0 of 3. gson, real bugs readable from the code, runs passing the real fix's tests: no help 5 of 5, loop 3 of 3, OKF bundle 5 of 5. gson, Error Prone turning a warning into a build error, runs that hit it by the agents' own reports: no help 3 of 5, loop in round 2 3 of 3, OKF bundle 0 of 5, loop plus its own fix in round 3 1 of 3, on a check the fix didn't cover. None of these splits is statistically significant." width="1800" height="709" loading="lazy" />
<figcaption>The same numbers as the text, side by side. Each cell is one to five runs on one model.</figcaption>
</figure>

The loop is for the environment. OKF is for facts that only live in someone's head, like a vendor's quirk or an incident that never made it into git; running both costs more than either and, in these tests, bought nothing extra I could measure.

OKF only earns its place when something is hidden. On a real library with bugs you can read in the code, it changed nothing. My made-up repos had a hidden incident because I put one there, and whether real repos hide enough of them to justify an interview is a question these tests can't answer.

If you do run both, let the loop own setup and keep the bundle for whatever the code can't show. I think they should share a channel too, so a knowledge note from the loop becomes a question for the next interview.

## What I want to do next

The first job is wiring the two together properly, because at the moment a knowledge note from the loop just sits in the weekly report while the next interview starts from scratch. There are open pull requests on both repos that turn those notes into follow-up questions in the bundle, one checkable `Q:` line per note, and they let a follow-up settle itself once a concept answers it rather than relying on somebody remembering to write "done". The part I care most about is that word similarity only proposes an answer; an agent judges it and a person confirms anything that's a hard rule. Edit the question or the concept afterwards and it reopens.

<figure class="guide-figure">
<img src="/guide-images/okf-friction-3-followups-wire.png" alt="Top row: a friction note, only conflicting-knowledge and task-context notes, with setup and verification notes staying in the weekly report; then review.py okf-followups, which matches the note to concepts anchored on the files the agent changed and merges notes about the same gap; then a follow-up with a Q: line, one checkable question per note in the bundle's follow-ups file, for a person to review and commit. Bottom row: followups.py status works out each question's state on every read: open, no concept looks like an answer yet; to-judge, a new or changed concept looks like an answer and similarity only proposes; to-confirm, an agent judged it answered and a hard rule needs a person to confirm; settled, answered and judged against the concept's current text. Notes: editing the concept or the question reopens the item by itself, and nobody writes done." width="1800" height="802" loading="lazy" />
<figcaption>The proposed wire. It's been tested end to end on one made-up bundle, not on a real team.</figcaption>
</figure>

I've only tried that on one made-up bundle with one judge model, though. Before the baseline step, the bundle's own concepts looked like answers to three questions they don't answer, scoring between 0.72 and 1.00, and that's why I won't let similarity settle anything on its own. I'd want it running on a real repo for a few weeks before I'd call it useful.

The `Integer` result needs its own test before I touch the loop's wording. That means a handful of tasks where the right fix is wider than the report, run with the scope line, without it and with an unrelated block of instructions of the same length, enough times that a 3 of 5 can't pass for chance.

The interview needs a harder engineer. In every test so far the simulated engineer volunteered the key fact in the first answer, so we were testing the bundle and not the interview. I'm running it with a real engineer separately, and I'd also like a simulated one who only answers the exact question asked, to see whether the skill's questions find the fact without help.

The skill also showed its Python roots on gson, where its helpers wanted Python in a Maven project (the rule-test one writes pytest stubs) and its prompts about service boundaries and tenants found very little in a library. If I want people using it on Java repos, those need a rethink.

On the loop side, the slow start bothers me. It only fixed the Error Prone rule in round three because round one had nothing to report. The loop already ships `fbl-doctor`, which checks a fresh checkout for undocumented test commands and similar gaps before any agent runs, and I haven't tried it on gson. If it would have flagged the build rule on day one, the loop wouldn't need weeks of notes to get going.

Finally, the bigger question none of this answers: how often real repos hide the kind of fact the parcel service did. If it's rare, OKF is an occasional tool for the few systems with that history; if it's common, the interview is worth its cost almost everywhere. The only way I can see to find out is to run the interview on a few real teams' services and count what it finds that the code doesn't show.

## What this doesn't show

Everything ran on one model (Claude Sonnet), across two made-up repos and one real one, with between one and five runs per cell. Nothing here would pass a significance test, not even the 3 of 3 against 0 of 3 splits.

Every engineer and maintainer was a model, and a helpful one. A real engineer who doesn't volunteer the key fact would test the interview properly.

On gson the build failures were self-reported, we had to paste the end-of-run prompt that asks for friction notes into the instructions because the hook couldn't fire, and we picked the maintainer's facts ourselves from summarised PR threads. One gson issue dates from 2024, so the model may have seen it in training, although the fix is from November 2026.

The write-ups, with every run's diff and harness, are in my project files. They aren't in a public repository yet.
