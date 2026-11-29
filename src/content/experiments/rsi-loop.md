---
title: "Can you train a looped model by keeping only the updates that pass a small hidden test? (RSI)"
description: "A keep-if-it-strictly-gains gate on 32 to 64 hidden problems let through about half of random, meaningless edits and showed them gaining 4 to 5 points that were not there. Looping deeper broke a model not trained to loop and only bent one that was. A gated self-training pilot found no measurable effect."
date: 2026-11-29T12:00:00+00:00
summary: "Three small local tests on GSM8K. A strict-gain gate passed 44% of random edits at 32 problems and showed them +5.4 points; the sealed set showed about -0.15. A hand-looped Qwen fell from 45.3% to 1.3% at two passes; Ouro-1.4B lost accuracy gradually. Gated and ungated self-training on Ouro: nothing measurable (one seed, detects about 5 points)."
type: "Controlled trial"
github:
  - label: "Data and code on GitHub"
    href: "https://github.com/meabs/experiments/tree/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop"
draft: false
experimentId: "RSI"
question: "If you improve a looped model by keeping only the weight updates that strictly beat the current model on a small hidden set, how much of what the gate accepts is real, and does the training itself move accuracy?"
status: published
evidenceGrade: published
agents:
  - name: "PyTorch 2.12 (ROCm), transformers 5.22.1 (Qwen) and 4.54.1 (Ouro), local"
    model: "Qwen3-0.6B-Base with layers 8 to 19 looped by hand; ByteDance Ouro-1.4B (trained to loop, 4 recurrent steps)"
    settings: "GSM8K, one worked example, greedy, up to 256 new tokens, deterministic grader; local AMD Strix Halo, no API spend"
runs: "48 random edits × (128 gate + 300 sealed problems); depth sweeps on 300 sealed problems; one-seed gated and ungated self-training pilot with 4 generations"
repo: "https://github.com/meabs/experiments"
report: "https://github.com/meabs/experiments/blob/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop/REPORT.md"
prediction: "https://github.com/meabs/experiments/blob/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop/README.md"
previewImage: "/guide-images/chart-rsi-gate.png"
previewAlt: "For gates of 32, 64 and 128 problems, the gain a strict-gain gate saw in passing random edits (+5.4, +3.7 and +2.5 points) against the gain of the same edits on 300 sealed problems (about -0.15 points each)."
topics:
  - verification
  - measurement
publishedOn: 2026-11-29
findings:
  - id: "RSI-1"
    statement: "A strict-gain gate on a small hidden set passed many random edits and showed them gaining; the sealed set showed no gain"
    metric: "sealed-set gain of edits that passed a gate of 32 problems (random edits to loop-control weights)"
    value: "-0.15 pts (the gate saw +5.4 pts; 44% of edits passed)"
    interval:
      low: "−0.44 pts"
      high: "+0.15 pts"
      method: "bootstrap 95% CI over passing edit-subset trials (10,000 resamples, seed 1); includes no change. The gate subsets reuse the same 48 edits, so the interval is narrower than the truth"
    n: "48 edits, 4 disjoint gate subsets of 32 problems, 300 sealed problems"
    detail:
      - "gate of 64: 53% passed, gate saw +3.7 pts, sealed -0.18 pts (-0.54 to +0.19)"
      - "gate of 128: 65% passed, gate saw +2.5 pts, sealed -0.13 pts (-0.61 to +0.37)"
      - "across all 48 edits the mean sealed change was -0.42 pts (-0.84 to -0.02): random edits slightly hurt"
    limits:
      - "one small model with a hand-looped block, GSM8K only, one noise size chosen by a pilot rule; says what the gate lets through, not whether a real training signal would pass it"
    source: "https://github.com/meabs/experiments/blob/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop/REPORT.md"
    status: current
    featured: false
  - id: "RSI-2"
    statement: "The gap between the gain a gate saw and the real gain shrank as the gate grew but never closed"
    metric: "gate gain minus sealed gain of passing edits"
    value: "5.5 pts at 32 problems, 3.9 at 64, 2.6 at 128"
    interval:
      low: "4.9 pts"
      high: "6.2 pts"
      method: "bootstrap 95% CI for the gate-of-32 gap; 64 gives 3.2 to 4.5 and 128 gives 1.9 to 3.3"
    n: "48 edits, gates of 32, 64 and 128 problems from one 128-problem pool"
    detail:
      - "the gate pool is easier than the sealed set (52.3% against 45.3% for the unedited model), so absolute numbers are not portable"
    limits:
      - "the three gate sizes are correlated because they reuse the same pool and edits"
    source: "https://github.com/meabs/experiments/blob/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop/REPORT.md"
    status: current
    featured: false
  - id: "RSI-3"
    statement: "Looping deeper broke a model that was never trained to loop and only bent one that was"
    metric: "GSM8K accuracy, Qwen hand-looped, 1 to 3 passes; Ouro-1.4B, 2 to 8 steps"
    value: "Qwen 45.3%, 1.3%, 0.0%; Ouro 39.3% (2 steps), 76.7% (4, default), 69.7% (6), 63.7% (8)"
    n: "300 sealed problems per point"
    detail:
      - "Qwen repeat-loop rate 1.0%, 8.3%, 27.7%; Ouro's stayed under 1%"
      - "Ouro is best at the depth it was trained for and loses accuracy in both directions"
    limits:
      - "descriptive, no significance test; two small models, greedy decoding, one prompt; the Qwen block was looped by hand, so its collapse says what untrained looping does, not what trained looping does"
    source: "https://github.com/meabs/experiments/blob/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop/REPORT.md"
    status: current
    featured: false
  - id: "RSI-4"
    statement: "Gated and ungated self-training on Ouro-1.4B produced no measurable change"
    metric: "sealed accuracy at 4 steps, ungated training minus untrained"
    value: "-1.7 pts (75.0% against 76.7%); at 6 steps +0.3 pts (70.0% against 69.7%)"
    interval:
      low: "−4.7 pts"
      high: "+1.3 pts"
      method: "paired bootstrap 95% CI over 300 problems at 4 steps; includes no change (6 steps: -3.7 to +4.0)"
    n: "1 seed per arm, 4 generations of 64 problems × 4 samples, 300 sealed problems"
    detail:
      - "the gated arm rejected all 4 updates and so matched the untrained model on all 300 problems at both depths"
      - "the gated arm's reward rose from 0.57 to 0.68 over generations although its weights never changed: different rollout problems each generation, so a rising reward is not evidence of learning"
    limits:
      - "a single seed per arm; the pilot could only detect a gain of about 5 points; the reward uses gold labels; the gate set was easier for Ouro (84.4%) than the sealed set (76.7%)"
    source: "https://github.com/meabs/experiments/blob/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop/REPORT.md"
    status: current
    featured: false
---

## Question

A public project claims a looped model can improve itself by making small updates to the weights that control the loop and keeping an update only if it strictly beats the current model on a small set of hidden problems. I wanted to test the approach, not the project: how much of what such a gate accepts is real, what happens when you loop a model deeper than it was built for, and does the training itself do anything?

**The short answer:** a gate on 32 to 64 problems accepted about half of random, meaningless edits and showed them gaining four to five points. On 300 sealed problems the same edits showed no gain. A gate of 128 shrinks the illusion but does not remove it. Looping deeper broke Qwen, which was never trained to loop, and only bent Ouro, which was. The gated self-training pilot on Ouro rejected every update, and the ungated arm moved accuracy by less than the pilot could detect.

**This experiment was designed and run with an AI agent** (Claude Code, working for me), locally with no API spend. I asked for it, approved running Ouro's remote code, and approved publishing it after reading the results.

## Prediction

Written into the [README](https://github.com/meabs/experiments/blob/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop/README.md) before the main run:

- **H1.** At least 20% of random edits pass a strict-gain gate of 32 problems. (Supported: 44%.)
- **H2.** The mean sealed gain of accepted edits is not above zero. (Supported.)
- **H3.** The gap between gate gain and sealed gain shrinks as the gate grows. (Supported: 5.5, 3.9, 2.6 points.)

The self-training pilot was cut to one seed per arm before it ran, because the first part showed one n=300 run is too noisy to detect small gains with two.

## Set-up

Two small models, because the original does not run on this machine. Qwen3-0.6B-Base with layers 8 to 19 run up to three times, never trained to loop. ByteDance Ouro-1.4B, built to loop four times. Task: GSM8K, one worked example, greedy decoding, a deterministic grader. The sealed set is the first 300 test problems and nothing selects on it.

**Gate test.** 48 candidates, each a random nudge to every o_proj and down_proj in the looped block. Each is scored on a 128-problem gate pool and the sealed set. Gate sizes of 32, 64 and 128 are simulated from disjoint subsets. A candidate passes if it strictly beats the unedited model on the same subset.

**Depth sweep.** Both models at several loop depths on the sealed set.

**Self-training pilot.** On Ouro, four generations of 64 problems with 4 samples each; reward 1 for a correct answer; one clipped sequence-level update on the 48 control tensors. One arm keeps an update only if a fixed 64-problem gate improves; the other keeps everything.

## Results

Findings RSI-1 to RSI-4 are at the top of the page.

<figure class="guide-figure">

<img src="/guide-images/chart-rsi-gate.png" alt="For gates of 32, 64 and 128 problems, the gain a strict-gain gate saw in passing random edits (+5.4, +3.7 and +2.5 points) against the gain of the same edits on 300 sealed problems (about -0.15 points each)." />

<figcaption>What the gate saw against what was there. Source: github.com/meabs/experiments, 2026-11-rsi-loop.</figcaption>

</figure>

<figure class="guide-figure">

<img src="/guide-images/chart-rsi-depth.png" alt="GSM8K accuracy by loop depth. Qwen hand-looped: 45.3% at one pass, 1.3% at two, 0.0% at three. Ouro-1.4B: 39.3% at 2 steps, 76.7% at 4, 69.7% at 6, 63.7% at 8." />

<figcaption>Depth sweep on 300 sealed problems.</figcaption>

</figure>

Why a gate misleads: a candidate only has to beat the baseline by one problem on a small set, and with enough candidates some will by luck. Choosing the winners then guarantees a gain that does not repeat. The bigger the set, the smaller the luck.

## Limits

- Small models and one task. Qwen's looping is bolted on, not trained in.
- The self-training pilot is one seed per arm and could not detect a gain under about 5 points. It says the recipe showed no effect here, not that it cannot work.
- The reward uses the gold label, which is a stronger check than a model checking itself.
- I tried a closed-form, no-backprop edit of the same weights on Qwen first. It did not repair two passes and damaged one pass. I did not tune it or run it on Ouro, so that is a failure of my retrofit, not a verdict on the method.
- The gate pool is GSM8K training problems, which Ouro may have seen.

## What this means

If you train by keeping only updates that pass a small hidden test, expect the test to wave through a lot of noise, and do not read a gain on it as a gain. Use a sealed set that nothing selects on, and a gate large enough that its noise is smaller than the effect you care about: for a few points, hundreds of problems rather than dozens. In this pilot the training itself did nothing measurable, so there was nothing real for the gate to find.

## What would be worth testing next?

These are proposals, not results.

- The same gate test on a model large enough to loop usefully, with several seeds.
- Self-training with a self-generated check rather than gold labels.
- A gate sized from the noise you measure, rather than a fixed 64.

## Reproduce

Everything is in [experiments/2026-11-rsi-loop](https://github.com/meabs/experiments/tree/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop), with the full write-up in [REPORT.md](https://github.com/meabs/experiments/blob/1e15dfc7423746df21bb6d09416d49a6a52cab4d/2026-11-rsi-loop/REPORT.md).
