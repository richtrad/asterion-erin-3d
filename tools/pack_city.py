"""Build the small initial city and spatial detail packs. Python 3 + NumPy.
Run after changing model.bin or mesta.bin, before updating asset versions.
The offline city still uses the original, unchanged inputs.
"""
import gzip
import hashlib
import json
from pathlib import Path
import struct
import numpy as np

root = Path(__file__).resolve().parents[1] / "docs" / "data"
out = root / "stream"
out.mkdir(exist_ok=True)
city = json.loads(gzip.decompress((root / "mesta.bin").read_bytes()))
raw = gzip.decompress((root / "model.bin").read_bytes())
rows = city["geom"]


def arrays(i):
    op, on, oc, oi, n, t, _, _, wide = rows[i]
    return [np.frombuffer(raw, dt, count, off).reshape(-1, k)
            for dt, count, off, k in [
                ("<f4" if wide else "<u2", n*3, op, 3),
                ("i1", n*4, on, 4), ("u1", n*4, oc, 4),
                ("<u2" if n < 65536 else "<u4", t, oi, 3)]]


def size(parts):
    return sum(a.nbytes for a in parts)


def outline(i, parts, name, has_medium):
    # Keep structural faces at their exact positions, including all light sources.
    # This geometry is only used until the original is available.
    points, normals, colors, tri = parts
    xyz = points.astype(float)
    if not rows[i][-1]:
        xyz *= np.array(rows[i][7]) / 65535
    a, b, c = xyz[tri].transpose(1, 0, 2)
    area = np.linalg.norm(np.cross(b-a, c-a), axis=1) / 2
    tag = colors[:, 3]
    lit = ((tag == 12) & (colors[:, 1] < 61)) | np.isin(tag, [17, 18, 21])
    mask = lit[tri].any(axis=1)
    if has_medium:
        # Keep lamps and roof tests on the high mesh while displaying the medium LOD.
        if name.startswith("Dům "):
            xz = xyz[tri][:, :, [0, 2]] + np.asarray(rows[i][6])[[0, 2]]
            sample = [.07, 2.6]
            mask |= ((xz.min(axis=1) <= sample) & (xz.max(axis=1) >= sample)).all(axis=1)
        if not mask.any():
            mask[area.argmax()] = True
    else:
        mask |= area > (0.18 if name.startswith("Za portálem") else 0.055)
        k = max(1, min(len(area), max(36, len(area)//22)))
        mask[np.argpartition(area, -k)[-k:]] = True
    ids, index = np.unique(tri[mask].reshape(-1), return_inverse=True)
    return [points[ids], normals[ids], colors[ids],
            index.astype("<u2" if len(ids) < 65536 else "<u4")]


def encode(entries, **meta):
    body = bytearray()
    items = {}
    for i, parts in entries.items():
        row = []
        for a in parts:
            body.extend(bytes(-len(body) % 4))
            row.append(len(body))
            body.extend(a.tobytes())
        items[i] = row + [len(parts[0]), parts[3].size]
    header = json.dumps(dict(items=items, **meta), separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    return gzip.compress(struct.pack("<I", len(header)) + header + body, compresslevel=5, mtime=0)


base, buckets = {}, {}
# These shapes are used to cut doorways or build other geometry at startup.
fixed = {"Podklad • Voda", "Dům kněžky Zagraxis", "Nakloněná Hospa",
         "DS · Arkýře a podloubí 070"}
for name, h, m, l, *_, instances in city["groups"]:
    for i in dict.fromkeys([h, m, l]):
        if i < 0 or i in base:
            continue
        parts = arrays(i)
        base[i] = parts
        if name in fixed or size(parts) < 11500 or name.startswith(("Povrch •", "Podklad •")):
            continue
        if h != m and i != h:
            continue  # retain the artist's lower LODs in full
        small = outline(i, parts, name, h != m and m >= 0)
        if size(small) > size(parts) * .70:
            continue
        base[i] = small
        # Separate eras, portals and often reused templates from local objects.
        region = "north" if name.startswith("DS ·") else "portal" if name.startswith("Za portálem") else "town"
        if len(instances) > 4:
            cell = (region, "templates", 0, 0)
        else:
            x, _, z = instances[0][:3]
            cell = (region, "street", int(x // 300), int(z // 300))
        buckets.setdefault(cell, {})[i] = parts

files, lookup, sizes = [], {}, []


def flush(entries):
    data = encode(entries)
    stem = hashlib.sha256(data).hexdigest()[:16]
    (out / (stem + ".bin")).write_bytes(data)
    for i in entries:
        lookup[i] = len(files)
    files.append(stem)
    sizes.append(len(data))


for key in sorted(buckets):
    pack, length = {}, 0
    for i, parts in buckets[key].items():
        if pack and length + size(parts) > 850000:
            flush(pack)
            pack, length = {}, 0
        pack[i] = parts
        length += size(parts)
    if pack:
        flush(pack)
starter = encode(base, files=files, lookup=lookup)
(out / "base.bin").write_bytes(starter)
print("Starter:", len(starter), "Detail:", sum(sizes), "max:", max(sizes),
      "chunks:", len(files), "models:", len(lookup), "of", len(base))
