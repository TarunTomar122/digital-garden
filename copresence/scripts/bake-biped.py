"""Bake the biped's MJCF meshes into one compact binary + manifest for the website.

Each (body, colour) group is merged, simplified, quantised to int16 (1/50 mm)
and written back to back. Eyes stay separate so the page can blink them.
"""
import json, struct, sys, re
from pathlib import Path
import numpy as np, trimesh, fast_simplification

src = Path(sys.argv[1]); out_dir = Path(sys.argv[2]); keep = float(sys.argv[3])
xml = (src / "biped.xml").read_text()

COLORS = {"0.91 0.90 0.87": "shell", "0.16 0.16 0.17": "servo", "0.11 0.11 0.12": "face", "0.18 0.18 0.19": "sole"}

# Walk the XML line by line to know which body each mesh geom belongs to.
groups = {}  # (body, material) -> [meshnames]
stack = []
for line in xml.splitlines():
    m = re.search(r'<body name="([^"]+)"', line)
    if m: stack.append(m.group(1))
    g = re.search(r'<geom type="mesh" mesh="([^"]+)"[^>]*rgba="([0-9. ]+?) 1"', line)
    if g:
        mesh, rgba = g.group(1), g.group(2)
        mat = COLORS[rgba]
        key = (stack[-1], mesh if mesh.startswith("eye") else mat)
        groups.setdefault(key, []).append(mesh)
    if "</body>" in line: stack.pop()

SCALE = 50.0  # int16 units per mm
blobs, manifest, offset, total_tris = [], [], 0, 0
for (body, kind), meshes in groups.items():
    parts = [trimesh.load_mesh(src / "meshes" / f"{m}.stl") for m in meshes]
    mesh = trimesh.util.concatenate(parts)
    mesh.merge_vertices()
    v, f = mesh.vertices.astype(np.float32), mesh.faces.astype(np.int32)
    target = keep if len(f) > 400 else 1.0
    if target < 1.0:
        v, f = fast_simplification.simplify(v, f, target_reduction=1.0 - target)
    q = np.round(v * SCALE)
    assert np.abs(q).max() < 32767, (body, kind, np.abs(v).max())
    pos = q.astype(np.int16).tobytes()
    idx_type = "u16" if len(v) < 65536 else "u32"
    idx = f.astype(np.uint16 if idx_type == "u16" else np.uint32).tobytes()
    pad = (-len(pos)) % 4
    manifest.append({"body": body, "kind": "eye" if kind.startswith("eye") else kind,
                     "positions": [offset, len(v) * 3], "indices": [offset + len(pos) + pad, len(f) * 3, idx_type]})
    blobs += [pos, b"\0" * pad, idx, b"\0" * ((-len(idx)) % 4)]
    offset += len(pos) + pad + len(idx) + ((-len(idx)) % 4)
    total_tris += len(f)

out_dir.mkdir(parents=True, exist_ok=True)
(out_dir / "biped.bin").write_bytes(b"".join(blobs))
(out_dir / "biped.json").write_text(json.dumps({"scale": SCALE, "groups": manifest}, separators=(",", ":")))
print(f"groups={len(manifest)} tris={total_tris} bytes={offset}")
