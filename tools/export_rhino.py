"""Extrai a casca do prédio de um .3dm para data/shell.json + data/shell.bin.
Uso: python export_rhino.py modelo.3dm pasta_de_saida
As posições saem em centésimos de pé (int16), com Z para cima."""
import json, sys, array
import rhino3dm as r

src, out = sys.argv[1], sys.argv[2]
m = r.File3dm.Read(src)
layer = {l.Index: l.FullPath for l in m.Layers}
S = '03_Building_Shell::'
GROUP = {
    'brick': ['Brick_Cornice', 'Brick_Piers_South', 'Brick_Walls'],
    'stone': ['Stone_Bands_Sills', 'Stone_Base', 'Parapet_Cap', 'Parapet_Inner_Face', 'Entry_Steps'],
    'slab': ['Floor_Slabs'],
    'roof': ['Roof', 'Rooftop_Equipment'],
    'frame': ['Storefront::Frame', 'Windows_Existing::Frame', 'Windows_Existing::Mullion_Panel',
              'Windows_New_16::Frame', 'Doors::Garage_Door', 'Doors::Residential_Entry', 'Doors::Service_Doors'],
    'glass': ['Storefront::Glass', 'Windows_Existing::Glass', 'Windows_New_16::Glass', 'Basement_Glass_Block'],
}
name = {S + v: g for g, vs in GROUP.items() for v in vs}
name['04_Interior::Core_Walls'] = 'core'
geo = {g: ([], []) for g in [*GROUP, 'core']}

def add(brep, group, xf=None):
    pos, idx = geo[group]
    if xf is None:  # geometria solta, fora do prédio
        b = brep.GetBoundingBox(True)
        if b.Min.X < -2 or b.Min.Y < -2 or b.Max.X > 93 or b.Max.Y > 152:
            return
    for i in range(len(brep.Faces)):
        mesh = brep.Faces[i].GetMesh(r.MeshType.Any)
        if mesh is None:
            continue
        if xf is not None:
            mesh = mesh.Duplicate(); mesh.Transform(xf)
        base = len(pos) // 3
        for k in range(len(mesh.Vertices)):
            v = mesh.Vertices[k]
            pos.extend((round(v.X * 100), round(v.Y * 100), round(v.Z * 100)))
        for k in range(len(mesh.Faces)):
            a, b, c, d = mesh.Faces[k]
            idx.extend((base + a, base + b, base + c))
            if d != c:
                idx.extend((base + a, base + c, base + d))

objs = {str(o.Attributes.ObjectId): o for o in m.Objects}
defs = {str(d.Id): d for d in m.InstanceDefinitions}
in_def = {str(i) for d in m.InstanceDefinitions for i in d.GetObjectIds()}
def place(o, xf):
    g = o.Geometry
    if isinstance(g, r.InstanceReferenceGeometry):
        t = g.Xform if xf is None else r.Transform.Multiply(xf, g.Xform)
        for i in defs[str(g.ParentIdefId)].GetObjectIds():
            place(objs[str(i)], t)
    elif isinstance(g, r.Brep) and layer[o.Attributes.LayerIndex] in name:
        add(g, name[layer[o.Attributes.LayerIndex]], xf)

for k, o in objs.items():
    if k not in in_def and layer[o.Attributes.LayerIndex].startswith((S, '04_Interior::Core')):
        place(o, None)

blob, meta = b'', {}
for g, (p, i) in geo.items():
    p2, i2 = array.array('h', p), array.array('I', i)
    meta[g] = {'pos': [len(blob), len(p2)]}
    blob += p2.tobytes(); blob += b'\0' * (-len(blob) % 4)
    meta[g]['idx'] = [len(blob), len(i2)]
    blob += i2.tobytes()
    print(g, len(p) // 3, 'vértices', len(i) // 3, 'triângulos', [min(p[a::3]) / 100 for a in range(3)], [max(p[a::3]) / 100 for a in range(3)])
open(out + '/shell.bin', 'wb').write(blob)
json.dump(meta, open(out + '/shell.json', 'w'))
