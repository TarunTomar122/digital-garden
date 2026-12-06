---
title: Inkling Self-Spec
description: Inkling-2-Mini 1.9× faster with the same accuracy, and no extra model
category: project
cover: /assets/posts/inkling-selfspec/fig_bars.png
date: 2026-12-06
tags:
    - llms
links:
    - type: link
      url: https://taruntomar122.github.io/inkling-selfspec/
    - type: github
      url: https://github.com/TarunTomar122/inkling-selfspec
    - type: paper
      url: https://github.com/TarunTomar122/inkling-selfspec/blob/main/paper/main.pdf
    - type: weights
      url: https://huggingface.co/tarat122/inkling-selfspec-p1-draft
seoTitle: "Inkling Self-Spec: Inkling-2-Mini 1.9× Faster With the Same Accuracy, No Extra Model"
seoDescription: "A router for the looped Inkling-2-Mini model: copy repeated text for free or draft with a single loop plus a small LoRA, then let the full 3-loop model check every token in one pass. 65 s instead of 126 s per answer on 75 fresh questions, 85.3% vs 84.0% accuracy, pre-registered and lossless."
related:
  - /projects/deltasr
  - /projects/spiking-timestral
updated: "2026-12-06"
---

![Stock Inkling-2-Mini takes 126 s per answer, with the router it takes 65 s: 1.9× faster, and 85.3% correct vs 84.0%](/assets/posts/inkling-selfspec/fig_bars.png)

*Average seconds per answer on 75 fresh reasoning, maths and code questions, stock vs the router on the same GPU.*

### Overview

**Inkling-2-Mini** is a looped model: for every token it writes, it runs 12 of its 24 layers three times. But most tokens don't need all that thinking. A lot of an answer is repeating the question, or writing words any small model would get right.

####

So I built **a router** that lets the model spend less of itself wherever it can. At each step it either copies a few tokens from earlier in the text, which is free, or drafts a few tokens with just one loop. Then the normal 3-loop model checks the whole guess at once and keeps only what it would have written itself.

####

- **1.9× faster:** a typical answer takes **65 s instead of 126 s**, and all 75 fresh questions got faster
- **Same accuracy:** 85.3% correct vs 84.0% for stock
- **Chat too:** everyday chat prompts got 1.54× faster (112 s vs 172 s)
- **No extra model:** the draft is Inkling-2-Mini itself, at one loop, plus a small 30.9M-parameter LoRA
- **Pre-registered:** before each run I wrote down the settings, questions and pass/fail rules, and reported the runs that failed too

### How it works

Here's one step of the router. It decides token by token how much of the model to spend: a free copy, one loop, or all three.

####

![One step of the router: if the last few tokens appeared before, copy what came next for free, otherwise draft up to 12 tokens with 1 loop plus a LoRA. Stock 3-loop Mini checks the whole guess in one pass and keeps the part it agrees with plus one token of its own. On fresh questions, 27% of kept tokens were free copies, 42% were 1-loop drafts and 31% came from the 3-loop model](/assets/posts/inkling-selfspec/router.svg)

####

**1. Copy.** Answers repeat a lot: the question, variable names, their own earlier sentences. If the last 4, 3 or 2 tokens showed up earlier in the text, the router just guesses the up to 15 tokens that came after them last time. This costs nothing.

####

**2. Draft.** Otherwise it runs the model with **one loop instead of three**, plus a small LoRA I distilled from the 3-loop model so the 1-loop version guesses more like it. It drafts up to 12 tokens and stops early at the first token where it's unsure.

####

**3. Check.** The real 3-loop model runs once over the whole guess. Checking 16 tokens in one pass costs about the same as writing 1 (around 180 ms on an H200). It keeps the longest part it agrees with, plus one token of its own, and the loop starts again.

####

On average each check keeps 3.2 tokens instead of 1. The 3-loop model still checks every single token, but only 31% of the answer is its own pick: 27% are free copies and 42% are 1-loop drafts it accepted.

### Is it really the same model?

Every kept token is one the 3-loop model would have picked itself, so the answers should be the same as stock. To check, I replayed every place where the router's answer differed from stock's and looked at the first token that differed.

####

Almost all of them were ties: two tokens so close that bf16 rounding can flip the choice either way. Five cases looked like possible bugs, so I recomputed each one 39 different valid ways, and every one of them fell inside normal rounding noise. So "lossless" here means the same greedy choices as stock, up to bf16 maths, not the exact same text every time.

####

The timing is fair too. Stock and the router answer each question in the same process, on the same GPU, with the same clock, in alternating order.

![All 75 questions plotted as stock time vs router time: every point is below the same-speed line, most near the 2× faster line](/assets/posts/inkling-selfspec/fig_scatter.png)

*Each dot is one question. Every one of the 75 is faster with the router, and most sit around 2× faster.*

### What didn't work

- **Spending the saved time on longer answers.** Letting it write up to 4,608 tokens stayed faster than stock but didn't make it any more accurate. The 4 answers that got cut off just got cut off again
- **A better draft.** One more round of distillation barely moved how often the draft agrees with the 3-loop model (89.31% to 89.38%), short of the 91% bar I'd set, so it stopped there
- **Not every chat prompt wins.** Chat still got 35% faster on average, but 7 of the 30 chat answers were slower than stock, at worst 1.25×

####

None of the ideas here are new on their own: speculative decoding, drafting with part of the same network, and copying from the prompt all exist. What's new is putting them together on a real looped model and measuring it carefully. The 1.9× is also in a plain Hugging Face setup at batch size 1, not an optimised server, so it isn't a head-to-head with faster numbers reported elsewhere.

### Try it

The code, pre-registrations and every number's source are on [GitHub](https://github.com/TarunTomar122/inkling-selfspec), the draft LoRA is on [Hugging Face](https://huggingface.co/tarat122/inkling-selfspec-p1-draft), and the eval logs are in [this dataset](https://huggingface.co/datasets/tarat122/inkling-selfspec-evals). The full write-up is in the [paper](https://github.com/TarunTomar122/inkling-selfspec/blob/main/paper/main.pdf), and there's a [one-page summary](https://taruntomar122.github.io/inkling-selfspec/) too.

####

I built this for the White Circle Halo Competition, running on H200s across Hugging Face Jobs, Modal, Nebius and my university's cluster. It's Apache-2.0, like the base model.
