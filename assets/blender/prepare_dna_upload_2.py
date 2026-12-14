"""Import the user-supplied DNA; preserve geometry, orient, recolor and compress."""
import bpy, math, json
import numpy as np
from pathlib import Path
from mathutils import Vector, Matrix
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.import_scene.gltf(filepath=str(ROOT/'assets/models/dna-upload-2-original.glb'))
scene=bpy.context.scene;scene.name='Firstpass_Uploaded_DNA'
objects=[o for o in scene.objects if o.type=='MESH']
bpy.context.view_layer.update()
# Bake source hierarchy transforms into the vertices before orienting uniformly.
for o in objects:
 world=o.matrix_world.copy();o.parent=None;o.matrix_world=Matrix.Identity(4);o.data.transform(world)
points=[v.co.copy() for o in objects for v in o.data.vertices]
# The supplied file includes an arbitrary presentation tilt. Use the principal
# molecular axis, rather than an axis-aligned box, to make the helix horizontal.
coords=np.array([tuple(v) for v in points],dtype=np.float64)
values,vectors=np.linalg.eigh(np.cov(coords.T))
principal=vectors[:,np.argmax(values)]
if principal[np.argmax(np.abs(principal))]<0:principal=-principal
rotation=Vector(tuple(principal)).rotation_difference(Vector((1,0,0))).to_matrix().to_4x4()
rotated=coords@np.array(rotation.to_3x3()).T
lo=rotated.min(axis=0);hi=rotated.max(axis=0);center=Vector(tuple((lo+hi)/2))
span=hi-lo
scale=min(25/span[0],6.8/max(span[1],span[2]))
transform=Matrix.Scale(scale,4)@Matrix.Translation(-center)@rotation
material=bpy.data.materials.new('Firstpass_Pearl');material.use_nodes=True
p=material.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.77,.745,.85,1);p.inputs['Roughness'].default_value=.24;p.inputs['Metallic'].default_value=.24;p.inputs['Coat Weight'].default_value=.85
for o in objects:
 o.data.transform(transform);o.data.materials.clear();o.data.materials.append(material)
 for poly in o.data.polygons:poly.material_index=0
bpy.context.view_layer.update()
# Remove only empty source hierarchy nodes; all mesh geometry is retained.
for o in list(scene.objects):
 if o.type!='MESH':bpy.data.objects.remove(o,do_unlink=True)
for o in objects:o.select_set(True)
bpy.context.view_layer.objects.active=objects[0];bpy.ops.object.join();dna=bpy.context.object;dna.name='DNA_by_ABSoln_Firstpass_Colours'
scene['attribution']='DNA by ABSoln, CC BY-NC 4.0; recolored and oriented for Firstpass.'
scene['source']='https://sketchfab.com/3d-models/dna-6d7adbbe634441e7b0bbda26848e4e67'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/blender/firstpass-dna-upload-2.blend'),check_existing=False)
out=ROOT/'public/models/firstpass-dna-upload-2-v1.glb'
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,use_active_scene=True,export_yup=True,export_animations=False,export_cameras=False,export_lights=False,export_extras=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=18,export_draco_normal_quantization=12)
manifest={'source':'assets/models/dna-upload-2-original.glb','author':'ABSoln','license':'CC BY-NC 4.0','source_url':scene['source'],'modifications':['recolored pearl white with violet hover material','centered, rotated and uniformly scaled','meshes joined and Draco compressed; source geometry retained'],'vertices':len(dna.data.vertices),'triangles':sum(len(p.vertices)-2 for p in dna.data.polygons),'bytes':out.stat().st_size}
(ROOT/'assets/models/dna-upload-2-attribution.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('UPLOADED_DNA_READY',json.dumps(manifest))
