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

### Overview

Tesla cars can show the driver a "chase cam" view: their own car driving through the real street, seen from a camera floating behind it. Mini Reality View is my home-made version of it.

####

Six ordinary car cameras go in, and a real-looking video of the car seen from 7.5 m behind and 2.4 m up comes out. It's camera-only: no LiDAR and no HD map at run time. Nothing ever filmed the street from that spot, so the model has to work out what that camera would see.

####

I test it on real drives from [nuScenes](https://www.nuscenes.org/), a public set of drives recorded in Boston and Singapore with six cameras around the car.

<video src="/assets/posts/mini-reality-view/splats-vs-model.mp4" poster="/assets/posts/mini-reality-view/splats-vs-model.jpg" autoPlay muted loop playsInline controls></video>

*Left: what the 3D step alone can build from the cameras, full of holes and smears. Right: the same moment after the video model. A real drive through a Boston junction.*

### Highlights

- **Camera-only:** six cameras in, photo-real chase view out
- **3D splats in one pass** with DrivingForward, rendered from the virtual chase camera
- **Wan 2.1 VACE (1.3B) + a trained LoRA** on the VACE branch, plugged into **CausVid** so a clip takes **3 steps** instead of 24
- **No invented cars:** drawing our own car into the input took made-up cars from 8 and 7 per drive to **0**
- **No jumps between clips:** overlapping clips are denoised together
- **3D step at 90 ms/frame**, the full pipeline at about 1 s/frame offline for now

### How it works

![Pipeline: 6 cameras, then 3D Gaussian splats, then our car, then the model's output](/assets/posts/mini-reality-view/pipeline.jpg)

####

| Step | What happens |
|---|---|
| 1. 3D splats | DrivingForward turns the six camera images into 3D Gaussian splats in one pass |
| 2. Chase view | The splats are rendered from a virtual camera 7.5 m behind and 2.4 m up, at 832×480. Stray splats and anything right behind us are removed, and every part no camera saw stays black |
| 3. Our car | Our car is drawn into that picture and marked "keep", so the model leaves it exactly as it is |
| 4. Video model | CausVid (3-step Wan 2.1) plus the trained VACE branch fills the holes and makes it photo-real. Overlapping 17-frame clips are denoised together, so there are no jumps |

####

Step 3 sounds small but it fixed a big problem. Without our car in the input, the spot where it should be was a black hole right in front of the camera, and the model loved filling it with a made-up car, often facing us.

### How it's trained

Nobody has a real photo taken from 7.5 m behind a car, so there's no ground truth for the chase view. The trick:

####

> Build the splats from one moment, then look at them from where the front camera will be a moment later. The car keeps driving, so a moment later its front camera really is at that spot, and it took a real photo there. That photo is the answer.

####

The "moment later" view has the same holes and smears as the chase view (the camera moves about 6 m and 1.7 s on average), so the model learns exactly the job it needs: repair, fill in, and make it look like the real photo.

####

- **951 clips** of 17 frames from real nuScenes drives. The drives I show are kept out of training
- **Moving cars are masked out** of the loss, since they're in a different place in the splats and in the photo
- **Only a LoRA is trained**, on the VACE guide branch, for 3,000 steps. The big model stays frozen, and the same LoRA is then plugged into CausVid unchanged

####

What didn't help: a text prompt ("a sharp, photo-real city street") barely sharpened anything, invented road markings in the holes and made rendering 2–3× slower. A special round of training on parked cars made solid cars, but often in the wrong colour (a white trailer came out rusty orange).

### Where it is now

| Goal | Status |
|---|---|
| Real-looking cars | ✅ Photographic, no invented cars, checked on 4 drives |
| Steady video | ✅ No jumps between clips |
| Live at 10 fps | 🔧 3D step is down to 90 ms/frame. A frame-by-frame version is training; today it runs about 1 s/frame offline |

####

Still broken: parked cars standing close together sometimes merge, painted lettering turns into scribbles, and people get lost now and then. Next up is a much bigger training set, 8,778 clips from nuScenes with front and back cameras, night and rain.

####

The full write-up with all four test drives is [here](https://taruntomar122.github.io/mini-reality-view/), and every experiment that didn't make it is in the [repo](https://github.com/TarunTomar122/mini-reality-view).

####

PS: nuScenes and CausVid are non-commercial licences, so this one is research only.
