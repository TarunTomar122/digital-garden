export type ResumeVariant = {
  name: string;
  html: string;
};

const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Cormorant+Garamond:ital,wght@0,300;0,400;1,400&display=swap">`;

// Matches the garden: Crimson Pro body, Cormorant display, brown accent,
// hairline rules instead of boxes. Background stays transparent so the
// page's dot grid shows through the iframe.
const sharedStyles = `
  *{box-sizing:border-box}
  :root{--ink:#1a1a1a;--soft:#4a4640;--muted:#6b6b6b;--accent:#8b7355;--accent-light:#b09a7e;--link:#5d7a8a;--link-hover:#3d5a6a;--hl:#9a5b2e}
  body{margin:0;color:var(--ink);background:transparent;font-family:"Crimson Pro",Georgia,serif;font-size:18px;line-height:1.8;-webkit-font-smoothing:antialiased}
  a{color:var(--link);text-decoration:none;border-bottom:1px solid rgba(93,122,138,.3);transition:color .3s ease,border-color .3s ease}
  a:hover{color:var(--link-hover);border-bottom-color:var(--link-hover)}
  h1,h2,h3,p,ul{margin:0}
  .resume{max-width:42rem;margin:0 auto;padding:8px 0 24px}
  .resume > header{text-align:center}
  .resume h1{font-family:"Cormorant Garamond",Georgia,serif;font-weight:300;font-size:2.6rem;letter-spacing:.05em;line-height:1.2}
  .tagline{margin-top:10px;font-style:italic;color:var(--soft);max-width:34rem;margin-inline:auto;line-height:1.65}
  .contact{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 22px;margin-top:16px;font-size:16.5px;font-style:italic}
  .resume > header::after{content:"";display:block;width:60px;height:1px;background:var(--accent-light);opacity:.5;margin:2.5rem auto 0}
  .section{margin-top:3.25rem}
  .label{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-style:italic;font-size:1.6rem;color:var(--accent);letter-spacing:.02em;line-height:1.3;margin-bottom:1rem}
  .label::before{content:"";display:block;width:40px;height:1px;background:var(--accent-light);opacity:.6;margin:0 0 1.3rem}
  .section > p{text-align:justify;hyphens:auto}
  .section > p + p{margin-top:1.1rem}
  .section > p + .item,.item + .item{margin-top:1.6rem}
  .item h3{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:1.45rem;letter-spacing:.01em;line-height:1.25}
  .item h3 a{color:var(--ink);border-bottom-color:rgba(26,26,26,.18)}
  .item h3 a:hover{color:var(--hl);border-bottom-color:var(--hl)}
  .item h3 .when{font-family:"Crimson Pro",Georgia,serif;font-size:15px;font-style:italic;color:var(--accent-light);letter-spacing:0;margin-left:.5em;white-space:nowrap}
  .item p{margin-top:4px;color:var(--soft)}
  .first::first-letter{font-family:"Cormorant Garamond",Georgia,serif;font-size:4.1em;font-weight:300;float:left;line-height:.85;margin:.06em .12em 0 0;color:var(--accent)}
  @media(max-width:640px){body{font-size:16.5px}.resume h1{font-size:2.1rem}.section > p{text-align:left}}
  @media print{body{font-size:12pt;line-height:1.6}.section{margin-top:1.6rem;break-inside:avoid-page}.resume > header::after{margin-top:1.2rem}}
`;

const plain = `
${fonts}<style>${sharedStyles}</style>
<main class="resume story">
  <header>
    <h1>Tarun Tomar</h1>
    <p class="tagline">I build robots, study small brains, and try to get AI models to do more with less. Currently a master&#8217;s student at the University of Edinburgh, previously a design engineer at Adobe.</p>
    <div class="contact"><a href="mailto:tomartarun2001@gmail.com">email</a><a href="https://www.tarat.space">tarat.space</a><a href="https://github.com/TarunTomar122">github</a><a href="https://x.com/tarat_211">@tarat_211</a></div>
  </header>

  <section class="section">
    <p class="first">Most of what I work on these days comes back to one question: how much intelligence can you get out of very little? Very few neurons, very little compute, very cheap hardware. Insects find their way around the world with tiny brains, and I keep finding that a useful place to start.</p>
  </section>

  <section class="section"><h2 class="label">What I&#8217;m working on now</h2>
    <article class="item"><h3>How ants remember their routes <span class="when">MSc dissertation</span></h3><p>For my dissertation I&#8217;m working with Barbara Webb on how ants learn, remember and sometimes forget the routes they travel. An ant that runs into a trap on a familiar path learns to detour around it, and I&#8217;m trying to reproduce that by combining two models of the insect mushroom body: one that recognises a familiar route, and one for the circuits that decide what to approach and what to avoid. It starts in simulation and, if all goes well, ends up on a real robot.</p></article>
    <article class="item"><h3><a href="https://www.tarat.space/projects/ted-gooseby">Ted</a> <span class="when">robotics, in progress</span></h3><p>After the arm I wanted something that has to balance. Ted is a small open-source biped I designed from scratch: about 28&nbsp;cm tall, 1&nbsp;kg, ten servos and a Raspberry Pi Zero&nbsp;2&nbsp;W for a brain. Every part is designed in code, the CAD goes straight into a MuJoCo twin, and a PPO walking policy trains there in 81 minutes on one GPU, with 4,096 Teds learning at once. He walks forwards, backwards and turns in sim without falling. All the parts are printed and the real robot is waiting on its last few servos.</p></article>
  </section>

  <section class="section"><h2 class="label">Teaching neural networks to be lazy</h2>
    <p>A lot of my research time goes into spiking, brain-inspired models: networks whose neurons only send a signal when something actually changes, so the compute follows how much is happening instead of how big the model is.</p>
    <article class="item"><h3><a href="https://www.tarat.space/projects/deltasr">DeltaSR</a> <span class="when">video upscaling</span></h3><p>A spiking video upscaler for live video like calls, webcams, doorbells and CCTV. It upscales 320&times;180 to 1280&times;720 frame by frame and only recomputes the parts of the frame that changed, so an empty doorbell scene costs almost nothing until someone walks in. On compressed fixed-camera video it beats the current state of the art, CDA-VSR (CVPR 2026), on all five benchmarks while using 3 to 9&times; less compute, and one dial trades quality for compute at run time with no retraining.</p></article>
    <article class="item"><h3><a href="https://www.tarat.space/projects/spiking-timestral">Spiking Timestral</a> <span class="when">forecasting on an FPGA</span></h3><p>I turned Mistral&#8217;s Timestral-28M time-series foundation model into a true spiking network and ran it on a ~$30 FPGA. It stays within 2% of the original model (18th of 53 on fev-bench), needs about 40% fewer weight reads, and matched the Python reference bit-for-bit on all 414 test series on the first try. Streaming one series at a time it uses about 19&times; less energy per forecast than a GPU.</p></article>
    <p>I&#8217;ve also tried the idea on signal classification and image generation, built a small compiler that turns trained networks into FPGA circuits, and most recently a spiking network that reasons through puzzles like Sudoku and mazes in loops, going quiet once its part of the puzzle is solved. I run most of this as a small AI-run lab, where models review each other&#8217;s plans before anything touches a GPU.</p>
  </section>

  <section class="section"><h2 class="label">Before this, at Adobe</h2>
    <p>At Adobe, I spent a good amount of time working on the <a href="https://spectrum-web-components.adobe.com/?path=/docs/patterns-ai-toolkit-conversational-pattern-overview–docs">AI Toolkit for Spectrum</a>. That started much earlier than just implementing components. I was working with designers, talking to product teams about the kinds of AI experiences they were trying to build, thinking through the interaction and visual patterns, and then helping turn that into something reusable across Adobe products.</p>
  </section>

  <section class="section"><h2 class="label">Things I&#8217;ve built</h2>
    <p>Outside work I tend to build smaller things whenever an interaction feels like it could be better.</p>
    <article class="item"><h3><a href="https://www.tarat.space/projects/mini-reality-view">Mini Reality View</a></h3><p>A home-made version of Tesla&#8217;s Reality View. Six ordinary car cameras go in, and a photo-real chase-cam video of the car comes out, with no LiDAR or HD maps. The cameras are turned into 3D Gaussian splats, and a Wan 2.1 video model I fine-tuned with a LoRA fills the holes and makes it look real in just 3 steps.</p></article>
    <article class="item"><h3><a href="https://www.tarat.space/projects/froggy">Froggy</a></h3><p>My SO-101 robot arm that you can just talk to. A realtime voice model plans, and reach and grab policies I trained in a digital twin of my desk do the physical work. Everything trains and runs on one MacBook.</p></article>
    <article class="item"><h3><a href="https://github.com/TarunTomar122/better-voice">BetterVoice</a></h3><p>I wanted voice input to AI to carry some of the context that is usually lost when you have to describe everything in words, so I made a macOS prototype where you can talk while circling things on your screen and the visual context gets captured alongside what you are saying. I put it online fairly quickly and it unexpectedly took off on X, which was fun.</p></article>
    <article class="item"><h3><a href="https://github.com/TarunTomar122/keep">Keep</a></h3><p>I built Keep for my fiancée. We have been long distance for most of our relationship, and I wanted something much quieter and more physical than another messaging app. It is a tiny camera and e-ink display system where a photo taken in one place eventually appears on the other person&#8217;s desk. I ended up working across the hardware, firmware, mobile app, image processing and the object itself.</p></article>
    <article class="item"><h3><a href="https://yourtrace.online">Trace</a></h3><p>A personalised daily briefing that tries to understand what you care about and compress everything happening in tech and AI into a small feed for you.</p></article>
    <article class="item"><h3><a href="https://stocksbrew.online">StocksBrew</a></h3><p>An open-source stock research app that Opus 5.5 built on its own over 24 hours, with Codex and Cursor acting as a strict judging council. My part was about three or four prompts and a lot of watching.</p></article>
  </section>

  <section class="section"><h2 class="label">Earlier research</h2>
    <p>Before the spiking work I spent a while on more conventional ML research. One piece looked at <a href="https://arxiv.org/pdf/2607.17052">pruning visual networks</a>, and another studied <a href="https://github.com/TarunTomar122/visual-grounding-decoder-study/blob/main/paper/icprs/main.pdf">visual grounding architectures and how much of the standard decoder architecture is actually necessary</a>.</p>
  </section>

  <section class="section"><h2 class="label">The thread through all of it</h2>
    <p>Looking back, it has mostly been one question asked at different depths. At Adobe it was how people should interact with intelligent systems. The side projects were me poking at that from the outside: giving AI more context, building quieter interfaces, letting agents do real work. Research pulled me further down, into how these models actually work and how little of them you really need. Robots and insect brains are the same question again, asked of the physical world: what is the smallest thing that can still behave intelligently, and what would it be like to live alongside?</p>
    <p>If any of that overlaps with what you are working on, <a href="mailto:tomartarun2001@gmail.com">say hi</a>.</p>
  </section>
</main>`;

export const RESUME_VARIANTS: readonly ResumeVariant[] = [{ name: "plain", html: plain }];

export function pickResumeVariant(): ResumeVariant {
  return RESUME_VARIANTS[0];
}
