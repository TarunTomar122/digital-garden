"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

// My first biped, rendered from its real CAD (baked by scripts/bake-biped.py
// into /models/biped.{json,bin}). three.js loads after the page has painted.
//
// Kinematics mirror biped.xml (MuJoCo, z-up, metres → millimetres here):
// torso → hip yaw (z) → hip roll (x) → hip pitch (y) → knee (y) → ankle (y).

type Side = "l" | "r";
type Leg = { yaw: number; roll: number; pitch: number; knee: number; ankle: number };

const TORSO_Z = 184.5;
const HIP_Y = 28;
const ROLL_Z = -50.1;
const THIGH_Y = 50;
const SHIN_Z = -66;
const FOOT_Z = -50;
/** Bottom of the sole in the foot frame (collision box centre minus half-height). */
const SOLE_Z = -18.4;

// Home keyframe from the MJCF: a slight crouch with the feet flat.
const HOME: Leg = { yaw: 0, roll: 0, pitch: -0.55, knee: 1.1, ankle: -0.55 };

/** Facing a little toward the hero text, so it looks at what you're reading. */
const BASE_YAW = -0.42;
const HINT_YAW = 0.14;

const COLORS = {
  shell: 0xe8e6de,
  servo: 0x2a2a2d,
  face: 0x1c1c1f,
  sole: 0x2e2e31,
  eye: 0xf3f1ea,
} as const;

const POSTER = "/models/biped-poster.webp";
const MODEL_JSON = "/models/biped.json";
const MODEL_BIN = "/models/biped.bin";

// Start the heavy downloads as soon as this module runs (during hydration),
// not after mount. Shared so a remount doesn't fetch twice.
let assets: Promise<[typeof import("three"), typeof import("three/examples/jsm/utils/BufferGeometryUtils.js"), Manifest, ArrayBuffer]> | null = null;
function loadAssets() {
  assets ??= Promise.all([
    import("three"),
    import("three/examples/jsm/utils/BufferGeometryUtils.js"),
    fetch(MODEL_JSON).then((r) => r.json() as Promise<Manifest>),
    fetch(MODEL_BIN).then((r) => r.arrayBuffer()),
  ]);
  assets.catch(() => {
    assets = null;
  });
  return assets;
}
if (typeof window !== "undefined") loadAssets();

type Manifest = {
  scale: number;
  groups: {
    body: string;
    kind: keyof typeof COLORS;
    positions: [number, number];
    indices: [number, number, "u16" | "u32"];
  }[];
};

export default function BipedRobot() {
  // Hints in the server HTML so the browser fetches the model before any JS runs.
  // (The poster <img> below is already in that HTML, so it needs no hint.)
  preload(MODEL_JSON, { as: "fetch", crossOrigin: "anonymous" });
  preload(MODEL_BIN, { as: "fetch", crossOrigin: "anonymous" });

  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const [THREE, { toCreasedNormals }, manifest, bin] = await loadAssets();
      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return; // no WebGL: leave the space empty rather than break the hero
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const canvas = renderer.domElement;
      canvas.className = "biped-canvas";
      host.appendChild(canvas);

      const scene = new THREE.Scene();
      // MuJoCo is z-up; three is y-up.
      const world = new THREE.Group();
      world.rotation.x = -Math.PI / 2;
      scene.add(world);
      const robot = new THREE.Group();
      world.add(robot);

      scene.add(new THREE.HemisphereLight(0xfffcf5, 0xd9d1c3, 1.9));
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(240, 420, 320);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xfff4e6, 0.55);
      rim.position.set(-300, 200, -260);
      scene.add(rim);

      // Soft contact shadow, drawn once into a canvas texture.
      const shadowTex = (() => {
        const c = document.createElement("canvas");
        c.width = c.height = 128;
        const g = c.getContext("2d")!;
        const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, "rgba(60,50,35,0.28)");
        grad.addColorStop(1, "rgba(60,50,35,0)");
        g.fillStyle = grad;
        g.fillRect(0, 0, 128, 128);
        return new THREE.CanvasTexture(c);
      })();
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
      );
      shadow.scale.set(190, 150, 1);
      shadow.position.z = 0.2;
      world.add(shadow);

      // Kinematic tree.
      const bodies: Record<string, InstanceType<typeof THREE.Group>> = {};
      const torso = new THREE.Group();
      torso.position.z = TORSO_Z;
      robot.add(torso);
      bodies.torso = torso;
      const joints = {} as Record<Side, Record<keyof Leg, InstanceType<typeof THREE.Group>>>;
      for (const side of ["l", "r"] as Side[]) {
        const s = side === "l" ? 1 : -1;
        const yaw = new THREE.Group();
        yaw.position.y = HIP_Y * s;
        const roll = new THREE.Group();
        roll.position.z = ROLL_Z;
        const pitch = new THREE.Group();
        pitch.position.y = THIGH_Y * s;
        const knee = new THREE.Group();
        knee.position.z = SHIN_Z;
        const ankle = new THREE.Group();
        ankle.position.z = FOOT_Z;
        torso.add(yaw);
        yaw.add(roll);
        roll.add(pitch);
        pitch.add(knee);
        knee.add(ankle);
        bodies[`${side}_hip_yaw_link`] = yaw;
        bodies[`${side}_hip_roll_link`] = roll;
        bodies[`${side}_thigh`] = pitch;
        bodies[`${side}_shin`] = knee;
        bodies[`${side}_foot`] = ankle;
        joints[side] = { yaw, roll, pitch, knee, ankle };
      }

      const materials = Object.fromEntries(
        Object.entries(COLORS).map(([k, color]) => [
          k,
          new THREE.MeshStandardMaterial({
            color,
            roughness: k === "shell" || k === "eye" ? 0.62 : 0.42,
            metalness: 0,
          }),
        ])
      ) as Record<keyof typeof COLORS, InstanceType<typeof THREE.MeshStandardMaterial>>;

      const geometries: InstanceType<typeof THREE.BufferGeometry>[] = [];
      const eyes: InstanceType<typeof THREE.Group>[] = [];
      for (const g of manifest.groups) {
        const raw = new Int16Array(bin, g.positions[0], g.positions[1]);
        const pos = new Float32Array(raw.length);
        for (let i = 0; i < raw.length; i++) pos[i] = raw[i] / manifest.scale;
        const idx =
          g.indices[2] === "u16"
            ? new Uint16Array(bin, g.indices[0], g.indices[1])
            : new Uint32Array(bin, g.indices[0], g.indices[1]);
        let geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        geo.setIndex(new THREE.BufferAttribute(idx, 1));
        geo = toCreasedNormals(geo, (32 * Math.PI) / 180);
        geometries.push(geo);
        const mesh = new THREE.Mesh(geo, materials[g.kind]);
        const parent = bodies[g.body];
        if (!parent) continue;
        if (g.kind === "eye") {
          // Pivot each eye about its own centre so it can blink.
          geo.computeBoundingBox();
          const c = new THREE.Vector3();
          geo.boundingBox!.getCenter(c);
          geo.translate(-c.x, -c.y, -c.z);
          const pivot = new THREE.Group();
          pivot.position.copy(c);
          pivot.add(mesh);
          parent.add(pivot);
          eyes.push(pivot);
        } else {
          parent.add(mesh);
        }
      }

      // The face has a third opening between the eyes for the depth sensor.
      // Fill it with face-coloured backing so the face reads as just two eyes.
      // (Face panel spans x 24.7–36 mm; the eyes start at x 33.2.)
      // It sits between the eyes (|y| < 13.6) and is flush with the face front at x 36;
      // same material as the panel, so the overlap shades identically.
      const sensorPlug = new THREE.BoxGeometry(10, 25, 18);
      geometries.push(sensorPlug);
      const plug = new THREE.Mesh(sensorPlug, materials.face);
      plug.position.set(31, 0, 59);
      torso.add(plug);

      const camera = new THREE.PerspectiveCamera(20, 1, 10, 4000);
      const target = new THREE.Vector3(0, 122, 0);
      camera.position.set(600, 250, 600);
      camera.lookAt(target);

      const resize = () => {
        const w = host.clientWidth;
        const h = host.clientHeight || w;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      // --- Motion ---------------------------------------------------------
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let hover = 0; // 0..1, eased
      let hovering = false;
      let pointerX = 0; // -1..1 across the host
      let yaw = BASE_YAW;
      let dragging = false;
      let dragStartX = 0;
      let dragStartYaw = 0;
      let dragMoved = false;
      let burstUntil = 0;
      let nextBlink = 1.5;
      const contact = new THREE.Vector3();

      const setLeg = (side: Side, leg: Leg) => {
        const j = joints[side];
        j.yaw.rotation.z = leg.yaw;
        j.roll.rotation.x = leg.roll;
        j.pitch.rotation.y = leg.pitch;
        j.knee.rotation.y = leg.knee;
        j.ankle.rotation.y = leg.ankle;
      };

      /** A foot lifted by `lift` (0..1) with the sole kept parallel to the ground. */
      const legPose = (lift: number, breathe: number, roll: number): Leg => {
        const bend = 0.26 * lift + breathe;
        return {
          yaw: 0,
          roll,
          pitch: HOME.pitch - bend,
          knee: HOME.knee + 2 * bend,
          ankle: HOME.ankle - bend,
        };
      };

      const onEnter = () => {
        hovering = true;
      };
      const onLeave = () => {
        hovering = false;
        pointerX = 0;
      };
      const onMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        pointerX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        if (dragging) {
          const dx = e.clientX - dragStartX;
          if (Math.abs(dx) > 3) dragMoved = true;
          yaw = dragStartYaw + dx * 0.012;
        }
      };
      const onDown = (e: PointerEvent) => {
        dragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartYaw = yaw;
        host.setPointerCapture(e.pointerId);
      };
      const onUp = (e: PointerEvent) => {
        if (dragging && !dragMoved) burstUntil = clock.elapsedTime + 1.6;
        dragging = false;
        if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId);
      };
      host.addEventListener("pointerenter", onEnter);
      host.addEventListener("pointerleave", onLeave);
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerdown", onDown);
      host.addEventListener("pointerup", onUp);
      host.addEventListener("pointercancel", onUp);

      const clock = new THREE.Clock();
      let raf = 0;
      let visible = true;
      let first = true;

      const frame = () => {
        raf = 0;
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;
        const bursting = t < burstUntil;

        // Steps only for a moment after a click; otherwise it just stands.
        const want = reduced ? 0 : bursting ? 1 : 0;
        hover += (want - hover) * (1 - Math.exp(-dt * 4));

        const freq = 1.5;
        const phase = t * freq * Math.PI * 2;
        const s = Math.sin(phase);
        const breathe = reduced ? 0 : 0.012 * Math.sin(t * 1.2);
        // Weight shifts over the stance foot, like its trained gait.
        const sway = 0.06 * s * hover;
        setLeg("l", legPose(Math.max(0, s) * hover, breathe, sway));
        setLeg("r", legPose(Math.max(0, -s) * hover, breathe, sway));

        // Turn toward the cursor; drag overrides, then eases back home.
        if (!dragging) {
          const goal = BASE_YAW + (hovering ? pointerX * HINT_YAW : 0);
          yaw += (goal - yaw) * (1 - Math.exp(-dt * 1.8));
        }
        robot.rotation.z = yaw;

        // Keep the lowest sole on the floor.
        torso.position.z = TORSO_Z;
        robot.updateMatrixWorld(true);
        let minZ = Infinity;
        for (const side of ["l", "r"] as Side[]) {
          contact.set(0, 0, SOLE_Z);
          joints[side].ankle.localToWorld(contact);
          world.worldToLocal(contact);
          minZ = Math.min(minZ, contact.z);
        }
        torso.position.z -= minZ;

        // Blink.
        if (!reduced && t > nextBlink) {
          const k = (t - nextBlink) / 0.16;
          const open = k >= 1 ? 1 : Math.abs(1 - 2 * k);
          for (const e of eyes) e.scale.z = Math.max(0.08, open);
          if (k >= 1) nextBlink = t + 2.5 + Math.random() * 4;
        }

        renderer.render(scene, camera);
        if (first) {
          first = false;
          setReady(true);
        }
        if (visible && !document.hidden) raf = requestAnimationFrame(frame);
      };

      const wake = () => {
        if (!raf && visible && !document.hidden) {
          clock.getDelta();
          raf = requestAnimationFrame(frame);
        }
      };
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        wake();
      });
      io.observe(host);
      document.addEventListener("visibilitychange", wake);
      wake();

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", wake);
        host.removeEventListener("pointerenter", onEnter);
        host.removeEventListener("pointerleave", onLeave);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerdown", onDown);
        host.removeEventListener("pointerup", onUp);
        host.removeEventListener("pointercancel", onUp);
        geometries.forEach((g) => g.dispose());
        Object.values(materials).forEach((m) => m.dispose());
        shadowTex.dispose();
        renderer.dispose();
        canvas.remove();
      };
    })().catch(() => {
      // Model failed to load: the hero still reads fine without it.
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={hostRef}
      className={`biped${ready ? " is-ready" : ""}`}
      role="img"
      aria-label="My first biped robot, rendered from its CAD. Click to make it step; drag to turn it."
    >
      {/* Same pose and camera as the 3D scene's first frame, so the swap is invisible. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="biped-poster" src={POSTER} alt="" width={520} height={520} fetchPriority="high" draggable={false} />
    </div>
  );
}
