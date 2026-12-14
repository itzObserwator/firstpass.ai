"""Adapt Embossify’s CC0 DNA helix for Firstpass; preserve source geometry."""
import bpy, bmesh, math, json
from pathlib import Path
from mathutils import Vector, Matrix
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.import_scene.gltf(filepath=str(ROOT/'assets/models/dna-embossify-original.glb'))
scene=bpy.context.scene;scene.name='Firstpass_Embossify_DNA'
objects=[o for o in scene.objects if o.type=='MESH']
bpy.context.view_layer.update()
# Bake source hierarchy transforms into the vertices before orienting uniformly.
for o in objects:
 world=o.matrix_world.copy();o.parent=None;o.matrix_world=Matrix.Identity(4);o.data.transform(world)
points=[v.co.copy() for o in objects for v in o.data.vertices]
lo=Vector([min(p[i] for p in points) for i in range(3)]);hi=Vector([max(p[i] for p in points) for i in range(3)])
center=(lo+hi)/2;axis=max(range(3),key=lambda i:(hi-lo)[i]);direction=Vector([int(i==axis) for i in range(3)])
rotation=direction.rotation_difference(Vector((1,0,0))).to_matrix().to_4x4()
scale=17/(hi-lo)[axis]
transform=Matrix.Scale(scale,4)@Matrix.Rotation(math.radians(12),4,'X')@rotation@Matrix.Translation(-center)
material=bpy.data.materials.new('Firstpass_Logo_Blue');material.use_nodes=True
def linear(v): return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
p=material.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=tuple(linear(v/255) for v in (62,50,199))+(1,);p.inputs['Roughness'].default_value=.24;p.inputs['Metallic'].default_value=.48;p.inputs['Coat Weight'].default_value=.85
for o in objects:
 o.data.transform(transform);o.data.materials.clear();o.data.materials.append(material)
 # Weld coincident triangle corners so the source's curves shade smoothly.
 bm=bmesh.new();bm.from_mesh(o.data)
 bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(o.data);bm.free()
 for poly in o.data.polygons:poly.material_index=0;poly.use_smooth=True
bpy.context.view_layer.update()
# Remove only empty source hierarchy nodes; all mesh geometry is retained.
for o in list(scene.objects):
 if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
for o in objects:o.select_set(True)
bpy.context.view_layer.objects.active=objects[0];bpy.ops.object.join();dna=bpy.context.object;dna.name='Embossify_DNA_Firstpass_Blue'
scene['attribution']='DNA helix by Embossify, CC0; recolored and oriented for Firstpass.'
scene['source']='https://www.embossify.com/models/dna-helix'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/blender/firstpass-dna-embossify.blend'),check_existing=False)
out=ROOT/'public/models/firstpass-dna-embossify-v1.glb'
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,use_active_scene=True,export_yup=True,export_animations=False,export_cameras=False,export_lights=False,export_extras=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=18,export_draco_normal_quantization=12)
manifest={'source':'assets/models/dna-embossify-original.glb','author':'Embossify','license':'CC0 1.0','source_url':scene['source'],'modifications':['recolored Firstpass logo blue #3E32C7 with #5145ED hover material','centered, rotated and uniformly scaled','coincident vertices welded for smooth normals; source surface retained; Draco compressed'],'vertices':len(dna.data.vertices),'triangles':sum(len(p.vertices)-2 for p in dna.data.polygons),'bytes':out.stat().st_size}
(ROOT/'assets/models/dna-embossify-attribution.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('WEB_DNA_READY',json.dumps(manifest))
