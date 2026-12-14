"""Procedural horizontal DNA sculpture, in web x/y/z coordinates."""
import bpy, math
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2]
bpy.context.preferences.filepaths.save_version=0
scene=bpy.data.scenes.new('Firstpass_DNA');bpy.context.window.scene=scene
collection=bpy.data.collections.new('DNA_Sculpture');scene.collection.children.link(collection)
def P(x,y,z):return Vector((x,-z,y))
def material(name,color,metal):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=.25;p.inputs['Coat Weight'].default_value=.7;return m
pearl=material('Pearl_Backbone',(.79,.78,.86),.22)
rung=material('Pearl_Base_Pairs',(.63,.60,.75),.28)
def tube(name,points,r,mat):
 c=bpy.data.curves.new(name,'CURVE');c.dimensions='3D';c.resolution_u=2;c.bevel_depth=r;c.bevel_resolution=4
 s=c.splines.new('POLY');s.points.add(len(points)-1)
 for v,p in zip(s.points,points):v.co=(*p,1)
 o=bpy.data.objects.new(name,c);collection.objects.link(o);o.data.materials.append(mat);return o
length=25
turns=3.4
def point(t,phase):
 x=(t-.5)*length;a=t*math.tau*turns+phase
 return P(x, .45*math.sin(x*.24)+x*.055+.82*math.cos(a),.82*math.sin(a))
for i in range(2):tube('Helix_Backbone_'+str(i+1),[point(n/700,i*math.pi) for n in range(701)],.115,pearl)
for i in range(68):
 t=(i+.5)/68;a=point(t,0);b=point(t,math.pi);mid=(a+b)/2
 tube('Base_Pair_%02d_A'%i,[a,mid],.058,rung);tube('Base_Pair_%02d_B'%i,[mid,b],.058,pearl)
 for side,p in enumerate([a,b]):
  bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.145,location=p)
  o=bpy.context.object;o.name='Backbone_Joint_%02d_%d'%(i,side)
  for c in list(o.users_collection):c.objects.unlink(o)
  collection.objects.link(o);o.data.materials.append(pearl)
  for f in o.data.polygons:f.use_smooth=True
scene['description']='Decorative DNA double helix, pearl ceramic, hover violet supplied by web shader.'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'assets/blender/firstpass-dna.blend'),check_existing=False)
# Two material batches; source preserves each rung and backbone.
deps=bpy.context.evaluated_depsgraph_get();batches={}
for o in list(collection.objects):
 mesh=bpy.data.meshes.new_from_object(o.evaluated_get(deps),depsgraph=deps);mesh.transform(o.matrix_world)
 name=o.data.materials[0].name
 import bmesh
 if name not in batches:batches[name]=bmesh.new()
 batches[name].from_mesh(mesh);bpy.data.meshes.remove(mesh)
for o in bpy.context.selected_objects:o.select_set(False)
for name,bm in batches.items():
 mesh=bpy.data.meshes.new('DNA_'+name);bm.to_mesh(mesh);bm.free();o=bpy.data.objects.new('DNA_'+name,mesh);scene.collection.objects.link(o);mesh.materials.append(bpy.data.materials[name]);o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models/firstpass-dna-v1.glb'),export_format='GLB',use_selection=True,use_active_scene=True,export_yup=True,export_animations=False,export_cameras=False,export_lights=False,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=16,export_draco_normal_quantization=12)
print('DNA_BUILD_COMPLETE')
