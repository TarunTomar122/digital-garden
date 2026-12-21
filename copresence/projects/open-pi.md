---
title: open-π1
description: An open, one-person rebuild of Physical Intelligence's π1 robot recipe, one idea per stage, each with a plain-words note
category: project
cover: /assets/posts/open-pi/thumb.jpg
date: 2026-12-20
wip: true
tags:
    - robotics
    - machine-learning
    - llms
links:
    - type: link
      url: https://taruntomar122.github.io/open-pi/
    - type: github
      url: https://github.com/TarunTomar122/open-pi
seoTitle: "open-π1: An Unofficial, Open, One-Person Rebuild of the π1 Robot Recipe"
seoDescription: "A small, open rebuild of Physical Intelligence's π1 vision-language-action recipe: Qwen3-1.7B-Base learns to see through SigLIP 2 and to act through a flow-matching action expert, about 2.5B parameters, trained on BridgeData V2 and tested in SimplerEnv. One idea per stage, each with a plain-words note."
related:
  - /projects/ted-gooseby
  - /writings/mechanistic-interpretability
  - /writings/on-robotics
updated: "2026-12-21"
---

![The open-π1 model: SigLIP 2 vision encoder and projector into Qwen3-1.7B-Base, a flow-matching action expert behind a stop-gradient wall, plus training-only video prediction, reasoning, FAST tokens and a value expert](/assets/posts/open-pi/cover.jpg)

### Overview

Physical Intelligence released π1 this month, and I wanted to know how much of its recipe one person can rebuild with public data and a shared cluster. **open-π1** is that attempt: a small, open version of the π1 recipe, built in public, one idea per stage, with a plain-words note for each.

####

It's a one-person open robotics lab (well, me and Claude). Each stage adds one idea from the π1 report on top of a base model, tests it on the same fixed simulator benchmark, and explains it in a note you can read without the code.

####

**This is very much a work in progress.** Stage 0 (data and simulators) is under way and the stage-1 toy is done. No robot model has been trained yet, so I'll keep updating this page as it goes.

####

It's unofficial and not affiliated with Physical Intelligence. They haven't released weights, code or data for π1, so everything is rebuilt from their public [technical report](https://www.pi.website/download/pi1.pdf) and [blog post](https://www.pi.website/blog/pi1). Where the report doesn't say how something was done, I make a choice and write it down.

### The model

About 2.5 billion parameters in four main parts:

- **Vision encoder:** a pretrained SigLIP 2 turns the camera frame into features, and a small projector squeezes them into 64 tokens
- **Language model:** Qwen3-1.7B-Base, which has only ever read text. It learns to read images during training, like π1's did
- **Action expert:** reads every layer of the language model and uses flow matching to output the next 8 moves of the arm
- **Value model:** learns how good each recorded action was, so the action expert can be asked for a high-quality action when the robot runs

####

The action expert and value model can read the language model but aren't allowed to change it. This is called **knowledge insulation**, and it keeps the language model from forgetting what it knows.

####

It won't match π1. Theirs has 8B parameters, a huge mix of internet, human video and multi-robot data, and real robots. Mine is about 2.5B, trained on one public dataset from one small arm, and tested in a simulator.

### What it learns from

<video src="/assets/posts/open-pi/bridge-clips.mp4" poster="/assets/posts/open-pi/bridge-clips.jpg" autoPlay muted loop playsInline controls></video>

*Four clips from BridgeData V2, the real robot recordings it trains on.*

####

[BridgeData V2](https://rail-berkeley.github.io/bridgedata/) is about 53,000 short clips of a small robot arm doing kitchen-toy tasks, each with video, arm movements and, for most, a written instruction. The language model also learns to see from about 0.9 million image-and-text examples. Every model is then tested in [SimplerEnv](https://github.com/simpler-env/SimplerEnv), which rebuilds the same robot and table, so no real robot is needed.

### The stages

![The seven stages of open-π1](/assets/posts/open-pi/stages.jpg)

####

| Stage | What gets built | Status |
|---|---|---|
| 0 | Set the table: data, simulators, a memory and speed pilot | 🚧 Under way |
| 1 | Turning noise into motion: flow matching, a 2D toy then a tiny policy | ✅ Toy done, tiny policy next |
| 2 | The base model: a text-only language model learns to see and act | Not started |
| 3 | Imagining the future: predicting future video | Not started |
| 4 | Saying what you're about to do: reasoning before acting | Not started |
| 5 | Learning from good and bad attempts: a value model | Not started |
| 6 | The honest scorecard: every checkpoint on the full test | Not started |

####

The memory pilot already ran: a stand-in of the same size trains on one 48 GB card and can be tested on an 11 GB card.

### Stage 1: turning noise into motion

<video src="/assets/posts/open-pi/stage1-toy-denoise.mp4" poster="/assets/posts/open-pi/stage1-toy-denoise.jpg" autoPlay muted loop playsInline controls></video>

*Flow matching builds paths out of random noise in 10 steps, and goes round the obstacle both ways.*

####

A dot has to get from start to goal with an obstacle in the way. Half the demos go over the top, half go under. A plain network that predicts the path directly averages the two routes and **drives into the obstacle 100% of the time**. A flow matching network of the same size goes round both ways and **hits it only 4% of the time**. That's the whole reason action experts like π1's use flow matching.

####

Everything is open source (Apache-2.0): the code, the plan, every decision and the notes are in the [repo](https://github.com/TarunTomar122/open-pi), and the [project page](https://taruntomar122.github.io/open-pi/) shows progress and the current training run.
