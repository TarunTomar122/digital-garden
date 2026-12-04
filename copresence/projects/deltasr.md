---
title: DeltaSR
description: Spiking live video upscaling that only computes where the video changed, with one dial to trade quality for compute
category: project
cover: /assets/posts/deltasr/bear.jpg
date: 2026-11-20
tags:
    - python
    - pytorch
    - spiking-neural-networks
    - super-resolution
    - video
links:
    - type: link
      url: https://taruntomar122.github.io/deltasr/
    - type: github
      url: https://github.com/TarunTomar122/deltasr
    - type: paper
      url: https://github.com/TarunTomar122/deltasr/blob/main/docs/paper/main.pdf
seoTitle: "DeltaSR: Spiking Live Video Super-Resolution That Only Computes Where the Video Changed"
seoDescription: "DeltaSR upscales live 320×180 video to 1280×720 frame by frame, recomputing only the 4×4 tiles that changed. On compressed fixed-camera video it beats CDA-VSR on all five benchmarks at 1/3 to 1/9 of its compute, and one run-time alertness setting trades quality for compute with no retraining."
related:
  - /projects/spiking-timestral
  - /projects/mini-reality-view
updated: "2026-12-04"
---

<video src="/assets/posts/deltasr/bear.mp4" poster="/assets/posts/deltasr/bear.jpg" autoPlay muted loop playsInline controls></video>

*A bear crosses a driveway at night. Left: the 320×180 input. Right: DeltaSR's 1280×720 output, with the tiles that spiked in orange. Compute stays near 5 G per frame on the empty scene and only goes up while the bear moves through.*

### Overview

Most live video is boring. Video calls, webcams, doorbells and security cameras are mostly the same still background, frame after frame. But video upscaling models still run the full network on every pixel of every frame.

####

**DeltaSR** is a spiking video upscaler that only does work where the video actually changed. It takes 320×180 video and outputs 1280×720, one frame at a time as it arrives. If a patch of background didn't change, it just reuses its last result.

####

- **Compute follows the scene:** about **5 G per frame** on an empty doorbell scene, rising to 13–70 G only while something moves
- **Beats CDA-VSR** (CVPR 2026) on all five compressed fixed-camera benchmarks, at **1/3 to 1/9 of its compute**
- **One dial, no retraining:** an "alertness" setting τ trades quality for compute at run time. On clean calls it goes from 34.23 dB at 49.5 G per frame down to 33.40 dB at 17.0 G
- **Small:** 1.8M parameters, 8-bit weights and 10-bit activations
- **Real-time on a GPU:** 43–46 fps on a single RTX 2080 Ti

### How it works

Here's one frame's journey through the model. The orange blocks are spiking: they only do work when something changes.

####

![One frame's journey through DeltaSR: the low-res frame goes through optical flow and an encoder, then memory reads of earlier frames, align and merge, 12 residual blocks with charge neurons and a ×4 upsampler, and only the 4×4 tiles that changed are recomputed](/assets/posts/deltasr/architecture.svg)

####

**1. Remember earlier frames.** DeltaSR carries features and its previous output from one frame to the next. Optical flow tells it how things moved, so it can read from frames t−1, t−2 and t−4 and line them up with the new frame.

####

**2. Only recompute tiles that changed.** The frame is split into 4×4 low-res tiles. If a tile changed less than the alertness threshold τ, it keeps its last output and skips all the work. Raise τ and more tiles stay asleep, saving compute at some cost to quality.

####

**3. Charge neurons inside the tiles that do run.** Every convolution input is a 10-bit charge neuron that only sends an update when its change since the last send crosses its own learned threshold. The receivers just add up the changes, so the integer maths stays exact.

####

**4. Still refresh.** On long, very still clips the reused tiles slowly drift. So after 16 quiet frames in a row the model does one full recompute, which fixes a 4.7–6.5 dB drift on long clips.

####

There's also **DeltaSR-C** for compressed H.264 streams. The video decoder already knows how things moved, so DeltaSR-C uses the decoder's motion vectors instead of running optical flow, and resets its memory on every keyframe.

### Results

Every model is charged the same way: billions of multiply-adds per frame, counting only the work that neural events actually trigger, plus always-on parts like optical flow. Rivals are charged their full per-frame cost.

####

![Quality vs compute on compressed H.264 video across six scene sets: DeltaSR-C in orange sits above CDA-VSR and other live models on calls, webcams, doorbells, MEVA CCTV and VCD2 webcams, at a fraction of the compute](/assets/posts/deltasr/results.jpg)

####

On compressed video, DeltaSR-C beats CDA-VSR (78.7 G per frame) on calls, webcams, doorbells, CCTV and VCD2 webcams, while using 3 to 9× less compute. On CCTV it's 27.62 dB at just 8.4 G per frame.

####

Where it doesn't win:

####

- **Busy, moving-camera video** (REDS): CDA-VSR is still better there
- **Webcams with lots of constant gesturing:** Mobile RRN gets more quality per unit of compute
- **Very still scenes at very low budgets:** Mobile RRN with simple frame reuse is cheaper
- **It's a compute count, not measured energy:** the multiply-add counter is checked to within 4% of BasicVSR++'s published count, but I haven't measured power on neuromorphic or FPGA hardware. A normal GPU still runs the dense network anyway

### Try it

The code, checkpoints and benchmarks are on [GitHub](https://github.com/TarunTomar122/deltasr), the full write-up is in the [paper](https://github.com/TarunTomar122/deltasr/blob/main/docs/paper/main.pdf), and there's an [interactive one-pager](https://taruntomar122.github.io/deltasr/) too. It's MIT licensed.
