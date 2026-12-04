---
title: Mini Reality View
description: A home-made Tesla-style Reality View. A diffusion model draws a chase-cam view of the car from its six cameras
category: project
cover: /assets/posts/mini-reality-view/thumbnail.jpg
date: 2026-12-04
tags:
    - python
    - pytorch
    - diffusion
    - computer-vision
links:
    - type: link
      url: https://taruntomar122.github.io/mini-reality-view/
    - type: github
      url: https://github.com/TarunTomar122/mini-reality-view
seoTitle: "Mini Reality View: A Home-Made Tesla-Style Chase Cam From Six Car Cameras"
seoDescription: "Six ordinary car cameras in, a photo-real chase view of the car out. 3D Gaussian splats from DrivingForward, our own car drawn in, and a Wan 2.1 VACE video model distilled to 3 steps with CausVid fill the holes and make it look real. Camera-only, no LiDAR, no HD map."
related:
  - /projects/froggy
  - /projects/own-transformer
updated: "2026-12-04"
---

![Top-left: the real front camera. Top-right: the 3D splat input with our car. Bottom: the model's output from two noise seeds](/assets/posts/mini-reality-view/thumbnail.jpg)

Tesla released FSD v15 recently, and the Reality View feature got me hooked. Seeing your own car driving through a real street from a floating chase cam, using just the car's cameras, made me want to build a small version of it myself.

####

**So I built Mini Reality View.** Six normal car cameras go in (tested on real drives from Boston and Singapore), and a chase-cam video from 7.5 meters behind the car comes out. No LiDAR, no HD maps.

<video src="/assets/posts/mini-reality-view/splats-vs-model.mp4" poster="/assets/posts/mini-reality-view/splats-vs-model.jpg" autoPlay muted loop playsInline controls></video>

*Left: the 3D Gaussian splats alone, full of holes and smears. Right: the same moment after the video model. A real drive through a Boston junction.*

### How it works

![Pipeline: 6 cameras, then 3D Gaussian splats, then our car, then the model's output](/assets/posts/mini-reality-view/pipeline.jpg)

####

There are four steps:

####

**1. Build the 3D scene.** [DrivingForward](https://github.com/fangzhou2000/DrivingForward), a feed-forward Gaussian splatting model, turns the six camera images into 3D Gaussian splats in one quick pass. No slow per-scene fitting.

####

**2. Look at it from behind the car.** The splats are rendered from a virtual camera 7.5 m behind and 2.4 m up, at 832×480. Anything no camera saw stays black, so the next step knows exactly what it has to fill in.

####

**3. Draw our own car in.** No model here, just drawing. Our car goes into the picture and those pixels are marked "keep".

####

**4. Make it look real.** [Wan 2.1 VACE](https://github.com/ali-vilab/VACE) (1.3B) running on [CausVid](https://github.com/tianweiy/CausVid), plus my trained LoRA, fills the holes and makes it photo-real in just 3 denoising steps.

####

The video model works on 17-frame clips. Neighbouring clips overlap and get denoised together, so the video doesn't jump every time a new clip starts.

### Training without an answer key

The most interesting part was figuring out how to train it when there is no answer key. Nobody has a camera floating behind a car recording real video from that exact spot.

####

The trick that worked: train on a view where a real photo **does** exist.

####

nuScenes is a recording. Six cameras film the whole drive, and it also logs exactly where the car and each camera were at every moment. So for every training example:

####

- **Build the 3D scene** (Gaussian splats) from the six cameras at one moment.
- **Render it from where the front camera will be 1.7 seconds later.** The car really drives to that spot, about 6 m ahead.
- **The answer key is just a later frame of the same recording:** the photo the front camera actually took from that spot. Same viewpoint, so the pixels line up.

####

The model's job is the same in training and in use: take a rough splat render full of holes and smears, and turn it into a real-looking picture **from that same viewpoint**. The only thing that changes is where the splats are rendered from:

####

- **During training, the input is the splats rendered from the front camera's view** (1.7 s later). The output is checked against the real front-camera frame.
- **During inference, the input is the splats rendered from the chase-cam view**, 7.5 m behind and 2.4 m above the car. There is no real photo from there, so there's nothing to check. The model just does the same cleanup it learned.

![Top: training. The input is the splats rendered from the front camera's spot 1.7 s later, and the output is checked against the real frame recorded there (red = moving cars, ignored). Bottom: inference. The input is the splats rendered from behind the car, and the output is the chase view](/assets/posts/mini-reality-view/training-vs-use.jpg)

####

So the model never sees a single chase-cam view while training. It learns "rough splat render → real-looking picture" on front-camera views, and that skill carries over to the chase cam.

### How the model is conditioned

Wan 2.1 VACE has a separate "VACE" branch that lets you give it a guide video. I give it the splat render as the guide, plus a mask that says, for every pixel, either **keep** (a camera saw this, copy it) or **fill** (black hole, invent something believable that fits).

####

Out of the box the model has never seen splats, so I trained a small LoRA on just the VACE branch while the big model stays frozen:

####

- **951 clips** of 17 frames from real nuScenes drives, with the "1.7 seconds later" front-camera photos as the answer key. The drives I show are kept out of training
- **Moving cars are masked out** of the loss, because a car that drove off between the two moments is in a different place in the splats and in the photo
- **3,000 steps** of training

####

That version followed the street well but came out soft and blurry, and it needed 24 steps per clip. So I swapped the base model for CausVid, a distilled copy of Wan that makes a video in just **3 steps**, and plugged the same LoRA into it unchanged. The output got way crisper: blobs turned into real-looking cars, kerbs and crossings, with 8× fewer steps.

![A rainy junction. Same input and same LoRA: the old 24-step model (middle) is blurry, CausVid in 3 steps (right) draws crisp cars and road](/assets/posts/mini-reality-view/causvid-vs-24-steps.jpg)

####

Things that didn't help: adding a text prompt ("a sharp, photo-real city street") barely sharpened anything and made it 2 to 3× slower, and a special training round on parked cars made solid cars, but often in the wrong colour (a white trailer came out rusty orange).

### Where it is now

Right now the 3D step runs at 90 ms/frame, and the full pipeline is around 1 second per frame offline. Still plenty of rough edges (parked cars close together sometimes merge, and road text turns into scribbles), so next up is training on a much bigger set of drives, including night and rain.
