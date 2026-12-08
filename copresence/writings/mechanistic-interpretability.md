---
title: Mechanistic Interpretability meets Robotics
description: How the same Jacobian math from robotics shows up inside LLMs and mechanistic interpretability
category: writing
date: 2026-12-08
tags:
    - AI
    - interpretability
    - Robotics
related:
    - /writings/on-robotics
updated: "2026-12-08"
---

I have always thought of AI models as some sort of a black box machine which do calculations in some very high dimensions that is not comprehensible by my human brain. Now to a certain degree it is true, but my recent readings of some interesting internet blogs like [Neurons as an Interpretable Basis](https://www.goodfire.com/research/neurons-as-an-interpretable-basis) and [Neuron basis theory](https://alignment.anthropic.com/2026/neuron-basis-theory/) revealed two new ideas to me:

One is that we have much better understanding of the inner workings of a neural network than I initially gave credit for, and two is that it is of very high importance for AI safety and regulations that we do work on improving our understanding of this topic.

## From black boxes to neurons

As a starting example, recent reports from Anthropic suggested a shift in their safety alignment research approach to focus more on [White-box monitoring and Mechanistic localization](https://transformer-circuits.pub/2026/priorities-update/index.html). In simple words, it suggests that treating these models as black boxes and then studying them through a lens of model cognition and generalization is getting harder with the newer, smarter AI models and we need to shift our understanding of the output towards a more granular level, i.e. figuring out how each neuron is contributing towards an output token.

We, as an industry, have lately been quite focused on using reasoning chains as a way to understand certain model behaviours and thus restrict them, but the recent improvements in AI models have resulted in models not using reasoning as clearly as they were doing previously. So a model like Fable 5.2 can solve a lot of problems without explicitly reasoning about a solution, just because a lot of those problems are trivial for a smart model like itself. And since we cannot rely on reasoning and other methods, the focus is now shifting towards understanding them at neuron levels.

This is where I got introduced to this idea of [J-lens](https://arxiv.org/html/2610.31955v1).

> To understand what an AI is "thinking" in its middle layers, researchers use the Jacobian lens (J-lens). By feeding thousands of diverse prompts through the model and averaging the math (Jacobians) of how early signals turn into final outputs, they create a reliable translator. This uncovers J-space: a tiny, low-dimensional subspace inside the model's brain that holds the concepts it is actually ready to put into words.

And as soon as I read this... my mind was blown 🤯

Because I have been dealing with this semi-painful thing called Jacobians in Robotics for an entire semester!!! Let me explain...

## Meanwhile, in robotics

There are two main ideas in robotics that explain how any part of a robot will behave. One is called forward kinematics and the other is inverse kinematics.

In forward kinematics, we take the joint angles of robot joints and figure out where the end effector will be in 3D space. It is sweet. It is simple.

![Forward kinematics](/assets/posts/mechanistic-interpretability/1-forward-kinematics.gif)

Inverse Kinematics, however, is slightly more complicated because in IK, we are interested in finding the joint angles that will result in a target position of the end effector (so the inverse of what we did earlier). Now I hope I don't need to explain why this is more useful as a tool.

![Inverse kinematics](/assets/posts/mechanistic-interpretability/2-inverse-kinematics.gif)

And one way we do IK is by calculating Jacobians for all joints of the robot... What does that mean??

A robot configuration lives in a nonlinear, multi-dimensional space that we can't easily visualize or reason about directly, so instead of doing traditional math to figure out how each joint connects and affects the end effector, we use something called a Jacobian matrix.

On paper, it tells us where the end effector will end up for a very small nudge in a joint angle, and then we compute the pseudoinverse of that Jacobian and do something like a gradient descent on joint angles to finally move the end effector to a target pose.

![Jacobian and robot configuration space](/assets/posts/mechanistic-interpretability/3-jacobian.gif)

This is not trivial, but it gives us a nice way to explain and reason about how a complex robot moves.

## Same math, different space

And that's basically the same idea J-space brings to LLMs... In the case of an LLM, the space is way higher dimensional, but the core intuition is the same. J-lens uses the Jacobian to map how changes in the middle layers translate to the final output, and if you invert that map (just like we do with the pseudoinverse in IK), you can start thinking about how to steer the end effector (the output of the model) toward a desired target (a safe and aligned subspace) by nudging the motor joints (the neuron activations).

![Robotics Jacobians vs LLM J-space](/assets/posts/mechanistic-interpretability/4-robotics-vs-llm.gif)

What excites me most about this is that robotics and control theory already have decades of Jacobian tricks up their sleeve, and seeing that same math show up in AI safety makes the two worlds feel a lot closer than I thought (even back when I was first writing [about getting into robotics](/writings/on-robotics)).

Isn't that beautiful?
