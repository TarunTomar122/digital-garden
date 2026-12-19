---
title: Ted (Gooseby)
description: An open-source 3D-printed biped I designed from scratch. He walks, gets back up by himself, and V2 is about to be printed
category: project
cover: /assets/posts/ted-gooseby/cover.jpg
date: 2026-12-03
wip: true
tags:
    - robotics
    - reinforcement-learning
    - hardware
links:
    - type: link
      url: https://taruntomar122.github.io/ted-gooseby/
    - type: github
      url: https://github.com/TarunTomar122/ted-gooseby
seoTitle: "Ted (Gooseby): An Open-Source 3D-Printed Biped Robot That Walks and Gets Up by Itself"
seoDescription: "Ted is a 28 cm, 1 kg two-legged robot with 10 STS3215 servos and a Raspberry Pi Zero 2 W. Every part is designed in code with build123d. Walking and get-up policies are trained in a MuJoCo twin tuned against the real robot, and the real Ted now walks, lifting his legs, and stands back up from a fall in about 3.5 s. Ted V2 adds enclosed legs, OLED eyes and a camera."
related:
  - /projects/froggy
  - /writings/on-robotics
updated: "2026-12-19"
---

![Ted standing on my floor, ready to walk](/assets/posts/ted-gooseby/cover.jpg)

### Overview

Ted is a small two-legged robot you can 3D print, wire up and teach to walk. He's about 28 cm tall, weighs about 1 kg, has 10 hobby servos, a Raspberry Pi Zero 2 W for a brain and a little 8×8 depth sensor for eyes. He's named after Ted Mosby from *How I Met Your Mother*.

####

**Ted walks now.** He balances, walks on my floor lifting his legs properly, turns, and gets back up by himself after a fall. Next up is Ted V2, which I'm about to print. I'll keep updating this page as he improves.

<video src="/assets/posts/ted-gooseby/walk-real.mp4" poster="/assets/posts/ted-gooseby/walk-real.jpg" autoPlay muted loop playsInline controls></video>

*The real Ted walking on my floor. The [full video with how I got there](https://x.com/tarat_211/status/2133596935810367621) is on X.*

<video src="/assets/posts/ted-gooseby/getup.mp4" poster="/assets/posts/ted-gooseby/getup.jpg" autoPlay muted loop playsInline controls></video>

*Getting up from face down by himself, in about 3.5 seconds.*

### Where Ted is today

| Step | Status |
|---|---|
| Design every part in code (build123d) | ✅ Done |
| Check every screw, cable and board against real part sizes | ✅ Done |
| Print, wire and assemble | ✅ Done |
| Build a physics twin in MuJoCo, tuned against recordings of the real robot | ✅ Done |
| Balance on the real robot | ✅ Done |
| Walk on the real robot | ✅ Walks forward lifting his legs, stands and turns |
| Get up after a fall | ✅ From face down or a side: 3 of 3 tries on the real robot. From his back: works in the twin, real robot next |
| Walk straight for a long time | ✅ Done, after fixing a 9° pull to the left |
| Ted V2: enclosed legs, OLED eyes, camera | 🖨️ About to print |

### Highlights

- **Walks and gets up on the real robot**, with everything worked out in simulation first
- **A MuJoCo twin** built straight from the CAD, with real part masses (about 1062 g), then tuned to the real servos: they reply about 36 ms late, and the twin now knows it
- **Walking policies trained with PPO** on MJX: 4096 Teds at once, 150 million steps in **81 minutes on one RTX 2080 Ti**
- **The policy runs on the Pi** in plain numpy, 50 times a second, at 0.6 ms per step
- **Drive him from a laptop** with arrow keys, buttons or voice, while a web page shows his real pose live in 3D

### The robot

| Part | What |
|---|---|
| Servos | 10× Feetech STS3215 (7.4 V), 5 per leg: hip yaw, hip roll, hip pitch, knee, ankle pitch |
| Brain | Raspberry Pi Zero 2 W + Waveshare bus servo adapter |
| Balance | Adafruit BNO085 IMU |
| Eyes | VL53L7CX 8×8 time-of-flight depth sensor, about 60° × 60° out to 3.5 m |
| Power | 2S Li-ion pack, 7.4 V, about 3000 mAh, roughly 1 hour of walking |

####

The leg layout is copied from [Open Duck Mini](https://github.com/apirrone/Open_Duck_Mini): same servos, same five joints per leg. Copying the proven leg saved weeks, so I only designed the parts I wanted to be different.

![Inside the torso: battery between the hip servos, boards on the deck above](/assets/posts/ted-gooseby/torso-inside.png)

####

You can spin the whole robot around, explode it into parts and see the wires in the [3D viewer](https://taruntomar122.github.io/ted-gooseby/cad/viewer.html).

### Teaching it to walk

Ted learns to walk in the twin first. Crashing a thousand virtual robots costs nothing, crashing the real one breaks parts.

####

The policy doesn't learn walking from nothing. A library of "textbook" steps is computed first, one for each forward speed and turn rate, and the policy is rewarded for loosely following it while it keeps its balance and obeys the joystick. It only sees what the real robot will see: the gyro, gravity direction, joystick, joint angles and speeds, its last few actions and a gait clock.

####

Every episode randomises floor friction, part masses, servo strength, sensor noise and delays, and shoves Ted around, so the policy doesn't rely on the twin being perfect.

####

There's **no ankle roll**, so a flat foot can't tilt sideways. To get his weight over one foot, Ted has to tip his whole body over that hip, the way a penguin waddles. That's why the early policies rocked their heads ±21°.

<video src="/assets/posts/ted-gooseby/walk.mp4" poster="/assets/posts/ted-gooseby/walk.jpg" autoPlay muted loop playsInline controls></video>

*An earlier walk in the MuJoCo twin.*

####

| Round | What changed | Result |
|---|---|---|
| 1 | Open Duck's recipe, with its randomisation bugs fixed | Walks, but rocks ±21° and walks a bit slow |
| 2 | Scored speed more strictly | Speed fixed, but turning broke |
| 3 | Hybrid gait table, speed scored over a whole stride | Turns again, rock ±10° |
| 4 | Penalised the head swaying sideways | Rock ±6.5°, head sway 40 mm |
| 5–8 | Higher steps, real servo ramps, standing still, motor faults | Nice in the twin, but drifted and tipped on the real floor |
| 9 | Fixed the contact solver, added real-Ted errors, a half-second memory, left-right symmetry and heading hold | **Best in the twin: goes where told about 90% of the time** (round 4: about 72%) |

### From the twin to the real floor

The first time the policy ran on the real Ted, he balanced for 11 seconds with every joint within about 1° of target. Then the problems showed up, one at a time:

- **One bad sensor reading dropped him.** The IMU once reported 86° while he was at 8.5°, and the safety code let go. Switching to software I2C fixed it, and the safety check now needs five bad readings in a row.
- **Zeroing joints by eye doesn't work.** Hip pitch was off by about 10° on one side and 7° on the other. In the twin, the walk survives zeros off by 3–4° but starts falling at 6°.
- **The twin was too easy on slippery floors.** Its contact solver ran 2 rounds per step, which made every policy fall on a slippery floor. At 20 rounds the twin matches reality, and training now uses 4 as a middle ground.

####

After that, his walks kept looking great in the simulator, but on my floor he'd just shuffle. Three things fixed it:

- **Make the simulator as bad as real life.** I recorded Ted walking badly on the floor, then tweaked the sim motors until they moved like his real ones. The biggest miss: the real motors start about 36 ms late, while the sim ones were instant. After that, walks that failed on my floor failed in the sim too.
- **Stop asking one neural net to do everything.** Walking forward is now one gait on a loop, every 0.5 s. The neural net still does standing and turning.
- **Use the same trick for the drift.** He was still pulling left, about 9° per walk. I fed his real walk back into the sim and changed the sim Ted until he went left too. That pointed to his hips being about 2° off from each other. I retuned for that, and it worked.

####

**TL;DR: the most important thing in sim2real is making your sim as close to real as possible.**

### Getting up

Getting up is a scripted motion with a small trained correction on top, and each motor may only move a little away from the script. From face down or a side, it stood the real Ted up 3 of 3 times, in about 3.5 seconds each.

####

From his back, he rocks up into a sitting V, tips onto his side and then does the side get-up. In the twin that works 100 of 100 times, and 92 of 100 with motors at 75% strength. The real robot is next.

### Ted V2

<video src="/assets/posts/ted-gooseby/v2-vs-v1.mp4" poster="/assets/posts/ted-gooseby/v2-vs-v1.jpg" autoPlay muted loop playsInline controls></video>

*Ted V1 (left), the robot I have now, next to the V2 redesign (right), both walking in the MuJoCo sim.*

####

V2 is the redesign I'm about to print. It keeps the same ten motors, but:

- **The legs are fully enclosed**, instead of open brackets around the servos
- **The feet sit closer together**, closer to Microduck's proportions (85 mm apart instead of 156 mm)
- **The shoes are thicker**
- **The head has OLED eyes and a camera**

####

Everything is open source (MIT): the CAD, print files, wiring plan, twin, trained policies and the full [build log](https://taruntomar122.github.io/ted-gooseby/docs/build-log.html), mistakes included, are all in the [repo](https://github.com/TarunTomar122/ted-gooseby). Build one, change it, share it.

####

Huge thanks to [Open Duck Mini](https://github.com/apirrone/Open_Duck_Mini) by Antoine Pirrone, whose servos, leg layout and training code Ted started from.
