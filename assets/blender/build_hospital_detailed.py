"""Build the editable Firstpass hospital in Blender and export a batched glTF.
Run with Blender 4.5+: blender --background --factory-startup --python this_file.py
Coordinates exposed by this script match the web camera: x, height, depth.
"""
import bpy, bmesh, math, json, time, sys
from pathlib import Path
from mathutils import Vector, Matrix
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
REFERENCE_EQUIPMENT = '--equipment-reference' in sys.argv
REFINED = '--refined' in sys.argv or REFERENCE_EQUIPMENT
VERSION = 4 if REFERENCE_EQUIPMENT else 3 if REFINED else 2
OUT = ROOT / f'public/models/firstpass-hospital-v{VERSION}.glb'
BLEND = ROOT / ('assets/blender/firstpass-hospital-reference.blend' if REFERENCE_EQUIPMENT else 'assets/blender/firstpass-hospital-refined.blend' if REFINED else 'assets/blender/firstpass-hospital-detailed.blend')
START = time.time()
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.data.scenes.new('Firstpass_Hospital')
bpy.context.window.scene = scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1
model = bpy.data.collections.new('Hospital_Architecture')
scene.collection.children.link(model)
font_path = '/System/Library/Fonts/Supplemental/Arial.ttf'
FONT = bpy.data.fonts.load(font_path) if Path(font_path).exists() else None
rng = np.random.default_rng(197)

def T(v): return Vector((v[0], -v[2], v[1]))
def color(hex):
    h = hex.lstrip('#'); rgb = [int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4 for v in rgb) + (1,)

def image(name, pixels, noncolor=False):
    a = np.asarray(pixels, dtype=np.float32)
    if a.ndim == 2: a = np.repeat(a[:,:,None],3,axis=2)
    rgba = np.concatenate([np.clip(a,0,1),np.ones((*a.shape[:2],1),dtype=np.float32)],axis=2)
    im = bpy.data.images.new(name,width=a.shape[1],height=a.shape[0],alpha=False)
    if noncolor: im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(rgba.ravel()); im.file_format = 'PNG'; im.pack()
    return im

N = 512
y,x = np.mgrid[0:N,0:N]/N
noise = rng.normal(0,1,(N,N))
stone_base = np.array([.79,.80,.78])[None,None,:] + noise[:,:,None]*.012
for _ in range(800):
    px,py = rng.integers(3,N-3,2); stone_base[py:py+2,px:px+2] += rng.uniform(-.07,.06)
stone_base[:2,:,:] = .62; stone_base[:,:2,:] = .62
woodwave = np.sin(x*310 + np.sin(y*8)*2 + np.sin(x*27)*1.5)
woodgrain = woodwave*.018 + np.sin(x*710+y*5)*.008 + noise*.003
wood_base = np.array([.64,.48,.33])[None,None,:] + woodgrain[:,:,None]
weave = (np.sin(x*N*math.pi/2)+np.sin(y*N*math.pi/2))*.018
fabric_base = np.array([.33,.46,.49])[None,None,:]+weave[:,:,None]+noise[:,:,None]*.007
paint_base = np.array([.87,.88,.86])[None,None,:]+noise[:,:,None]*.003
textures = {}
for name,base,rough in [('Stone',stone_base,.48),('Oak',wood_base,.62),('Fabric',fabric_base,.88),('Paint',paint_base,.84)]:
    height = base.mean(axis=2)
    dx,dy = np.gradient(height)
    normal = np.stack([-dy*3,-dx*3,np.ones_like(height)],axis=2)
    normal /= np.maximum(np.linalg.norm(normal,axis=2)[:,:,None],.001)
    textures[name] = (image(name+'_Albedo',base),image(name+'_Normal',normal*.5+.5,True),image(name+'_Roughness',np.round(np.clip(rough+noise*.012,.1,.98)*32)/32,True))

# Clean scanned veneer supplies pore/grain detail; remaining finishes are generated.
oak_maps=[]
for suffix in ['diff','nor_gl','rough']:
    im=bpy.data.images.load(str(ROOT/'assets/materials/hospital'/('white_oak_veneer_'+suffix+'_1k.jpg')))
    if suffix!='diff':im.colorspace_settings.name='Non-Color'
    if suffix=='rough':im.scale(512,512)
    im.pack();oak_maps.append(im)
textures['Oak']=tuple(oak_maps)

def material(name,hex,rough=.55,metal=0,tex=None,alpha=1,emission=0):
    m = bpy.data.materials.new(name); m.use_nodes=True
    bs = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    bs.inputs['Base Color'].default_value=color(hex); bs.inputs['Roughness'].default_value=rough; bs.inputs['Metallic'].default_value=metal
    if alpha < 1:
        bs.inputs['Alpha'].default_value=alpha; m.surface_render_method='DITHERED'; m.diffuse_color=(*color(hex)[:3],alpha)
    if emission:
        bs.inputs['Emission Color'].default_value=color(hex); bs.inputs['Emission Strength'].default_value=emission
    if tex:
        for im,target in [(textures[tex][0],'Base Color'),(textures[tex][2],'Roughness')]:
            node=m.node_tree.nodes.new('ShaderNodeTexImage'); node.image=im; node.extension='REPEAT'; m.node_tree.links.new(node.outputs['Color'],bs.inputs[target])
        node=m.node_tree.nodes.new('ShaderNodeTexImage'); node.image=textures[tex][1]
        nm=m.node_tree.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=.35
        m.node_tree.links.new(node.outputs['Color'],nm.inputs['Color']);m.node_tree.links.new(nm.outputs['Normal'],bs.inputs['Normal'])
    return m
M = {
 'floor':material('Floor_Stone','#ffffff',tex='Stone'),
 'paint':material('Wall_Paint','#ffffff',tex='Paint'),
 'oak':material('Warm_Oak','#ffffff',tex='Oak'),
 'fabric':material('Clinical_Upholstery','#ffffff',tex='Fabric'),
 'white':material('Medical_Polymer','#eeeFEB',.31),
 'stone':material('Solid_Surface_Stone','#eeeee8',.26),
 'metal':material('Brushed_Aluminium','#a4afb3',.3,.78),
 'steel':material('Polished_Stainless','#b9c3c4',.2,.87),
 'dark':material('Charcoal_Hardware','#35434b',.49),
 'ink':material('Sign_Ink','#35404c',.65),
 'muted':material('Sign_Secondary','#75818a',.67),
 'violet':material('Firstpass_Violet','#7965bf',.44),
 'glass':material('Room_Glazing','#bfd5da',.16,.08,alpha=.13),
 'frost':material('Privacy_Film','#dce5e4',.8,alpha=.55),
 'curtain':material('Curtain_Textile','#adc6c8',.93),
 'rubber':material('Castor_Rubber','#354448',.85),
 'light':material('Warm_Light_Diffuser','#fff4dd',.3,emission=2),
 'display':material('Display_Backlight','#c8d8dc',.3,emission=.12),
 'screen':material('Display_Dark','#263a42',.38),
 'paper':material('Clinical_Paper','#f1f1e9',.9),
 'red':material('Emergency_Control','#984946',.5),
 'bore':material('Imaging_Bore_Liner','#b5c0c1',.33,.2),
}

def link(obj,mat=None):
    model.objects.link(obj)
    if mat: obj.data.materials.append(M[mat] if isinstance(mat,str) else mat)
    obj['firstpass_component']=obj.name
    return obj

def uv(obj,scale=1):
    mesh=obj.data
    if not isinstance(mesh,bpy.types.Mesh): return
    layer=mesh.uv_layers.new(name='UVMap')
    for p in mesh.polygons:
        axis=max(range(3),key=lambda i:abs(p.normal[i])); axes=[i for i in range(3) if i!=axis]
        for li in p.loop_indices:
            co=mesh.vertices[mesh.loops[li].vertex_index].co
            layer.data[li].uv=(co[axes[0]]*scale,co[axes[1]]*scale)

def box(name,at,size,mat='white',bevel=.012,segments=3):
    # Mesh coordinates are native Blender; web dimensions are x,height,depth.
    sx,sz,sy=size; sx/=2;sy/=2;sz/=2
    verts=[(-sx,-sy,-sz),(-sx,-sy,sz),(-sx,sy,-sz),(-sx,sy,sz),(sx,-sy,-sz),(sx,-sy,sz),(sx,sy,-sz),(sx,sy,sz)]
    faces=[(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3),(0,2,3,1),(4,5,7,6)]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],[tuple(reversed(f)) for f in faces]);mesh.update()
    obj=link(bpy.data.objects.new(name,mesh),mat);obj.location=T(at);uv(obj)
    if bevel:
        for poly in mesh.polygons: poly.use_smooth=True
        mod=obj.modifiers.new('Manufactured edge radii','BEVEL');mod.width=min(bevel,min(size)/3);mod.segments=segments
        mod=obj.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL');mod.keep_sharp=True
    return obj

def cylinder(name,a,b,r,mat='steel',vertices=20,r2=None):
    p,q=T(a),T(b); direction=q-p
    mesh=bpy.data.meshes.new(name);bm=bmesh.new();bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=vertices,radius1=r,radius2=r if r2 is None else r2,depth=direction.length);bm.to_mesh(mesh);bm.free()
    obj=link(bpy.data.objects.new(name,mesh),mat);obj.location=(p+q)/2;obj.rotation_mode='QUATERNION';obj.rotation_quaternion=direction.to_track_quat('Z','Y')
    for poly in mesh.polygons:poly.use_smooth=len(poly.vertices)==4
    uv(obj);return obj

def tube(name,points,r,mat='steel'):
    curve=bpy.data.curves.new(name,'CURVE');curve.dimensions='3D';curve.resolution_u=2;curve.bevel_depth=r;curve.bevel_resolution=2
    sp=curve.splines.new('POLY');sp.points.add(len(points)-1)
    for p,co in zip(sp.points,points):p.co=(*T(co),1)
    return link(bpy.data.objects.new(name,curve),mat)

def ring(name,at,major,minor,mat='metal',axis=(0,0,1),nu=64,nv=10):
    verts=[];faces=[]
    for i in range(nu):
        u=i*2*math.pi/nu
        for j in range(nv):
            v=j*2*math.pi/nv;verts.append(((major+minor*math.cos(v))*math.cos(u),(major+minor*math.cos(v))*math.sin(u),minor*math.sin(v)))
    for i in range(nu):
        for j in range(nv):faces.append((i*nv+j,((i+1)%nu)*nv+j,((i+1)%nu)*nv+(j+1)%nv,i*nv+(j+1)%nv))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    obj=link(bpy.data.objects.new(name,mesh),mat);obj.location=T(at);obj.rotation_mode='QUATERNION';obj.rotation_quaternion=T(axis).to_track_quat('Z','Y')
    for p in mesh.polygons:p.use_smooth=True
    uv(obj);return obj

def text(name,content,at,size=.12,mat='ink',align='CENTER'):
    curve=bpy.data.curves.new(name,'FONT');curve.body=content;curve.size=size;curve.align_x=align;curve.extrude=.0006;curve.resolution_u=3
    if FONT:curve.font=FONT
    obj=link(bpy.data.objects.new(name,curve),mat);obj.location=T(at);obj.rotation_euler=(math.pi/2,0,0);return obj

def sign(name,at,title,subtitle='',width=2.5):
    x,y,z=at;box(name+'_Frame',(x,y,z-.025),(width+.025,width*.24+.025,.04),'metal',.012)
    box(name+'_Face',(x,y,z),(width,width*.24,.012),'paper',.01)
    box(name+'_Accent',(x-width*.49,y,z+.009),(.015,width*.23,.005),'violet',.001)
    text(name+'_Title',title,(x,y+.01,z+.012),width*.065)
    if subtitle:text(name+'_Subtitle',subtitle,(x,y-width*.063,z+.013),width*.027,'muted')

def rotated(obj,at,turn):
    # Rotate around a group point in the web coordinate system.
    pivot=T(at); R=Matrix.Rotation(turn,3,'Z'); q=obj.rotation_quaternion.copy() if obj.rotation_mode=='QUATERNION' else obj.rotation_euler.to_quaternion(); obj.location=pivot+R@(obj.location-pivot);obj.rotation_mode='QUATERNION';obj.rotation_quaternion=R.to_quaternion()@q

def chair(name,at,turn=0,office=False):
    x,y,z=at;before=set(model.objects)
    box(name+'_Seat',(x,y+.47,z),(.58,.115,.58),'fabric',.055,5)
    back=box(name+'_Back',(x,y+.85,z-.23),(.57,.62,.085),'fabric',.07,5)
    for side in [-1,1]:
        cylinder(name+'_ArmPost',(x+side*.28,y+.47,z+.17),(x+side*.28,y+.67,z+.17),.016)
        cylinder(name+'_Arm',(x+side*.28,y+.67,z-.2),(x+side*.28,y+.67,z+.26),.022)
        box(name+'_ArmPad',(x+side*.28,y+.686,z+.01),(.055,.026,.4),'dark',.018)
    # Upholstery seams are geometric, not painted lines.
    tube(name+'_Stitch',[ (x-.255,y+.535,z-.22),(x-.255,y+.535,z+.22),(x+.255,y+.535,z+.22),(x+.255,y+.535,z-.22)],.0022,'muted')
    if office:
        cylinder(name+'_Lift',(x,y+.12,z),(x,y+.43,z),.042)
        for i in range(5):
            a=i*math.tau/5;px=x+math.cos(a)*.32;pz=z+math.sin(a)*.32
            cylinder(name+'_Spoke',(x,y+.14,z),(px,y+.1,pz),.022)
            cylinder(name+'_Wheel',(px-.025,y+.06,pz),(px+.025,y+.06,pz),.052,'rubber')
    else:
        for a in [-.24,.24]:
            for b in [-.23,.23]:cylinder(name+'_Leg',(x+a,y+.04,z+b),(x+a,y+.43,z+b),.018)
    for obj in set(model.objects)-before:rotated(obj,at,turn)

def monitor(name,at,turn=0):
    x,y,z=at;before=set(model.objects)
    box(name+'_Base',(x,y+.015,z),(.34,.025,.23),'dark',.025)
    cylinder(name+'_Stem',(x,y+.03,z-.03),(x,y+.28,z-.03),.027,'metal')
    box(name+'_Bezel',(x,y+.46,z),(.69,.43,.035),'dark',.025)
    box(name+'_LCD',(x,y+.46,z+.022),(.635,.365,.005),'display',.004)
    box(name+'_Sidebar',(x-.23,y+.46,z+.026),(.12,.35,.002),'violet',.001)
    text(name+'_Screen_Title','Care workspace',(x-.15,y+.585,z+.029),.029,'ink','LEFT')
    text(name+'_Screen_Subtitle','Illustrative clinical view',(x-.15,y+.544,z+.029),.013,'muted','LEFT')
    for row,caption in enumerate(['Appointments','Intake forms','Care summary']):
        yy=y+.493-row*.057
        box(name+'_UI_Row',(x+.055,yy,z+.027),(.36,.042,.002),'paper',.003)
        text(name+'_Row_Label',caption,(x-.11,yy-.006,z+.030),.014,'ink','LEFT')
        box(name+'_Row_Status',(x+.185,yy,z+.031),(.055,.009,.002),'violet',.002)
    box(name+'_Keyboard',(x,y+.015,z+.4),(.44,.025,.15),'white',.012)
    for row in range(4):
        for col in range(13):box(name+'_Key',(x-.195+col*.031,y+.03,z+.35+row*.029),(.023,.006,.018),'paper',.002,1)
    box(name+'_Mouse',(x+.34,y+.028,z+.4),(.06,.04,.1),'white',.025)
    for obj in set(model.objects)-before:rotated(obj,at,turn)

print('FIRSTPASS: materials and geometry helpers ready',flush=True)

def cabinet(name,at,width=1.7):
    x,y,z=at
    box(name+'_Carcass',(x,y+.43,z),(width,.84,.57),'oak',.018)
    box(name+'_Top',(x,y+.88,z),(width+.07,.055,.63),'stone',.025)
    for i in range(3):
        px=x-width/3+i*width/3
        box(name+'_Door',(px,y+.44,z+.3),(width/3-.025,.75,.025),'white',.012)
        cylinder(name+'_Handle',(px+.14,y+.35,z+.33),(px+.14,y+.53,z+.33),.008)
    # Inset basin and swan-neck mixer.
    box(name+'_SinkFlange',(x+.45,y+.916,z),(.47,.016,.35),'steel',.055)
    box(name+'_Basin',(x+.45,y+.925,z),(.36,.008,.25),'bore',.04)
    pts=[]
    for i in range(18):
        t=i/17;pts.append((x+.45,y+.94+.22*math.sin(t*math.pi*.75),z-.17+.14*t))
    tube(name+'_Mixer',pts,.012)
    for px in [x+.32,x+.58]:cylinder(name+'_TapControl',(px,y+.91,z-.17),(px,y+.96,z-.17),.022)

def glazing(name,at,width,turn=0):
    x,y,z=at;before=set(model.objects)
    box(name+'_Glass',(x,y+1.72,z),(width,2.95,.008),'glass',0)
    for side in [-1,1]:box(name+'_Mullion',(x+side*width/2,y+1.72,z),(.045,3.1,.055),'metal',.008)
    for height in [.19,3.25]:box(name+'_Frame',(x,y+height,z),(width,.045,.055),'metal',.008)
    for h in [1.05,1.13]:box(name+'_Film',(x,y+h,z+.009),(width,.028,.004),'frost',0)
    for obj in set(model.objects)-before:rotated(obj,at,turn)

def portal(name,z,title,sub):
    for x in [-4.65,4.65]:box(name+'_Wall',(x,1.64,z),(5,3.28,.2),'paint',.015)
    box(name+'_Header',(0,3.17,z),(4.35,.34,.24),'paint',.012)
    for side in [-1,1]:
        x=side*2.13;box(name+'_Jamb',(x,1.5,z+.14),(.075,3,.08),'metal',.009)
        # Open sliding leaves remain outside the camera opening.
        box(name+'_OpenLeaf',(side*2.7,1.5,z+.16),(.98,2.9,.012),'glass',0)
        cylinder(name+'_Pull',(side*2.28,1,z+.22),(side*2.28,1.45,z+.22),.017)
    sign(name+'_Wayfinding',(0,2.91,z+.2),title,sub,2.2)

# Architecture and building services.
box('Hospital_Foundation',(0,-.18,-9),(14.2,.32,34.2),'stone',.045)
box('Hospital_Floor',(0,-.012,-9),(14,.024,34),'floor',0)
box('West_Wall',(-7,1.7,-9),(.18,3.4,34),'paint')
box('Rear_Wall',(0,1.7,-26),(14,3.4,.18),'paint')
box('Ceiling_Panels',(0,3.55,-9),(14,.14,34),'paint')
for x in [-5,-2,1,4]:box('Ceiling_Rail',(x,3.465,-9),(.018,.014,34),'metal',.003)
for z in [4,0,-4,-8,-12,-16,-20,-24]:
    box('Ceiling_Crossrail',(0,3.46,z),(13.8,.018,.018),'metal',.003)
    box('LED_Housing',(0,3.445,z),(2.48,.045,.29),'metal',.01)
    box('LED_Diffuser',(0,3.417,z),(2.38,.012,.22),'light',.009)
    for x in [-4,4]:
        box('HVAC_Frame',(x,3.44,z),(.64,.025,.38),'metal',.008)
        box('HVAC_Opening',(x,3.423,z),(.56,.008,.3),'dark',.003)
        for i in range(8):box('HVAC_Louver',(x-.25+i*.072,3.411,z),(.018,.018,.29),'white',.002)
    box('Window_Plaster',(7,.31,z),(.18,.62,3.98),'paint')
    box('Daylight_Glazing',(6.97,1.95,z),(.012,2.55,3.8),'glass',0)
    box('Window_Reveal',(7.15,1.95,z),(.02,2.6,3.9),'display',0)
    box('Window_Post',(6.88,1.95,z+1.96),(.11,2.65,.065),'metal',.008)
    box('Window_Crossbar',(6.88,1.95,z),(.08,.055,3.9),'metal',.007)
    box('Window_Stone_Sill',(6.73,.65,z),(.43,.055,3.96),'stone',.009)
    box('West_Skirting',(-6.86,.09,z),(.095,.18,3.98),'bore',.025)
    cylinder('Handrail_Bracket',(-6.98,.86,z),(-6.73,.86,z),.018)
cylinder('Continuous_Handrail',(-6.72,.88,6),(-6.72,.88,-25),.032,'metal',32)
for z in [-3.5,-10,-19]:
    box('Wall_Power_Plate',(-6.84,.33,z),(.014,.11,.2),'white',.01)
    for h in [.31,.35]:box('Outlet_Insert',(-6.828,h,z),(.004,.015,.065),'dark',.001)

# Reception: millwork, furniture, hardware and check-in devices.
box('Reception_Counter_Core',(-1.8,.51,-2.8),(3.8,1.02,1.22),'oak',.17,6)
box('Reception_Stone_Worktop',(-1.8,1.05,-2.8),(3.94,.095,1.35),'stone',.06,5)
box('Reception_Recessed_Plinth',(-1.8,.08,-2.165),(3.33,.12,.04),'dark',.009)
box('Reception_Underlight',(-1.8,.17,-2.16),(3.32,.016,.018),'violet',.004)
for i in range(28):box('Oak_Slat_Shadow',(-3.44+i*.123,.57,-2.176),(.008,.7,.015),'muted',.002,1)
sign('Reception_Brand',(-1.8,.63,-2.146),'RECEPTION','Patient registration & check-in',1.9)
monitor('Reception_Workstation',(-2.6,1.1,-2.8),math.pi)
box('Card_Terminal',(-.6,1.13,-2.48),(.16,.095,.22),'dark',.025)
box('Terminal_Screen',(-.6,1.183,-2.48),(.11,.005,.12),'display',.006)
box('Visitor_Document_Tray',(-1.05,1.11,-2.48),(.28,.03,.21),'white',.016)
for i in range(3):box('Visitor_Paper',(-1.05,1.129+i*.002,-2.48),(.24,.001,.17),'paper',0)
sign('Lobby_Welcome',(-4.6,2.35,-5.85),'Welcome to Firstpass','Connected care starts here',3.25)
for i,z in enumerate([-.4,-1.45,-2.5,-3.55]):chair('Waiting_Chair_%02d'%i,(-5.7,0,z),math.pi/2)
box('Waiting_Table',(-5.6,.41,1.05),(.75,.05,.75),'oak',.035)
cylinder('Waiting_Table_Stem',(-5.6,.03,1.05),(-5.6,.39,1.05),.07)
box('Waiting_Table_Base',(-5.6,.025,1.05),(.48,.04,.48),'metal',.07)
for i in range(3):box('Patient_Information_Leaflet',(-5.65+i*.07,.442+i*.002,1.02),(.17,.001,.23),'paper',0)
# Lobby clock and safety equipment.
ring('Lobby_Clock_Rim',(-5.4,2.45,-5.84),.21,.012,'metal')
cylinder('Lobby_Clock_Face',(-5.4,2.45,-5.87),(-5.4,2.45,-5.843),.2,'paper',48)
for i in range(12):
    a=i*math.tau/12;px=-5.4+math.sin(a)*.174;py=2.45+math.cos(a)*.174
    box('Clock_Tick',(px,py,-5.821),(.009,.019,.003),'muted',.001)
tube('Clock_Hands',[(-5.47,2.49,-5.816),(-5.4,2.45,-5.816),(-5.36,2.59,-5.816)],.004,'ink')
cylinder('Fire_Extinguisher',(-6.71,.62,-4.65),(-6.71,1.02,-4.65),.075,'red',32)
box('Extinguisher_Handle',(-6.71,1.06,-4.65),(.12,.055,.07),'dark',.009)
box('Extinguisher_Label',(-6.71,.84,-4.572),(.07,.17,.005),'paper',.002)
portal('OPD_Entry',-6,'OPD CONSULTATION','Consultation rooms 01–04  →')
print('FIRSTPASS: reception and architecture built',flush=True)

# Outpatient consultation suite.
glazing('Consultation_Glazing',(2.6,0,-11.3),4.6,math.pi/2)
box('Clinician_Desk',(4.7,.77,-10.8),(2.1,.075,.88),'oak',.045)
for x in [3.87,5.53]:box('Desk_Steel_Leg',(x,.38,-10.8),(.045,.75,.63),'metal',.008)
box('Desk_Cable_Channel',(4.7,.68,-11.05),(1.7,.08,.12),'dark',.015)
monitor('OPD_Workstation',(4.2,.82,-10.8))
chair('Patient_Consultation_Chair',(4.5,0,-9.5))
chair('Clinician_Task_Chair',(4.9,0,-11.8),math.pi,True)
cabinet('OPD_Clinical_Cabinet',(3.55,0,-13.55))
sign('OPD_Room_Sign',(4.8,2.4,-13.85),'CONSULTATION 01','Outpatient care',2.9)
# Exam couch with articulated back support, paper roll and locking castors.
box('Exam_Couch_Frame',(5.7,.58,-12.65),(.8,.075,1.95),'metal',.025)
box('Exam_Couch_Mattress',(5.7,.72,-12.45),(.76,.17,1.42),'fabric',.07,6)
back=box('Exam_Couch_Backrest',(5.7,.84,-13.34),(.76,.15,.55),'fabric',.06,5)
back.rotation_euler.x=math.radians(-16)
box('Exam_Couch_Pillow',(5.7,.98,-13.36),(.56,.1,.33),'paper',.045,4)
box('Exam_Paper_Sheet',(5.7,.808,-12.35),(.62,.003,1.3),'paper',0)
cylinder('Exam_Paper_Roll',(5.32,.65,-13.62),(6.08,.65,-13.62),.065,'paper',32)
for x in [5.41,5.99]:
    for z in [-13.32,-11.98]:
        cylinder('Couch_Frame_Leg',(x,.12,z),(x,.56,z),.025)
        cylinder('Couch_Locking_Castor',(x-.025,.075,z),(x+.025,.075,z),.055,'rubber')
cylinder('Exam_Task_Lamp_Stand',(6.5,.06,-12.7),(6.5,1.72,-12.7),.022)
cylinder('Exam_Task_Lamp_Arm',(6.5,1.72,-12.7),(6.07,1.65,-12.7),.019)
cylinder('Exam_Task_Lamp_Shade',(6.07,1.59,-12.7),(6.07,1.67,-12.7),.13,'white',32)
# Privacy fabric is a genuine folded surface with suspension rings.
verts=[];faces=[];nu=96;nv=12
for i in range(nu+1):
    u=i/nu
    for j in range(nv+1):
        v=j/nv;verts.append(tuple(T((6.47+.043*math.sin(u*math.pi*22),.4+v*2.15,-13.47+u*2.35))))
for i in range(nu):
    for j in range(nv):a=i*(nv+1)+j;faces.append((a,a+nv+1,a+nv+2,a+1))
mesh=bpy.data.meshes.new('Privacy_Curtain');mesh.from_pydata(verts,[],faces);mesh.update();obj=link(bpy.data.objects.new('Privacy_Curtain',mesh),'curtain')
for p in mesh.polygons:p.use_smooth=True
uv(obj)
cylinder('Curtain_Track',(6.47,2.66,-13.6),(6.47,2.66,-11),.022)
for i in range(13):ring('Curtain_Suspension',(6.47,2.6,-13.44+i*.19),.028,.005,'metal',axis=(1,0,0),nu=16,nv=6)
# Clinical trolley with trays, guard rails, supplies and rubber castors.
for x in [2.97,3.53]:
    for z in [-12.9,-12.5]:
        cylinder('Trolley_Post',(x,.12,z),(x,.96,z),.014)
        cylinder('Trolley_Castor',(x-.02,.065,z),(x+.02,.065,z),.055,'rubber',16)
for y in [.23,.54,.88]:
    box('Trolley_Tray',(3.25,y,-12.7),(.63,.025,.48),'steel',.025)
    tube('Trolley_Tray_Guard',[(2.96,y+.055,-12.49),(2.96,y+.055,-12.91),(3.54,y+.055,-12.91),(3.54,y+.055,-12.49)],.009)
box('Dressing_Pack',(3.12,.96,-12.7),(.2,.11,.22),'paper',.025)
for x in [3.36,3.46]:
    cylinder('Clinical_Bottle',(x,.9,-12.8),(x,1.1,-12.8),.027,'display',20)
    cylinder('Bottle_Cap',(x,1.1,-12.8),(x,1.125,-12.8),.022,'white',16)
# Wall diagnostics and service panel. No patient data or claimed measurements.
box('Wall_Vitals_Housing',(5.1,1.5,-13.67),(.5,.37,.08),'white',.045,5)
box('Wall_Vitals_Display',(5.1,1.5,-13.624),(.42,.29,.005),'screen',.005)
for row in range(3):
    pts=[]
    for i in range(90):
        spike=i%23;dy=.012*math.sin(i*.2)+(.03*math.sin((spike-8)*math.pi/4) if 8<spike<16 else 0)
        pts.append((4.92+i*.004,1.59-row*.085+dy,-13.618))
    tube('Illustrative_Waveform',pts,.002,'display')
tube('Vitals_Cable',[(5.27,1.3,-13.62),(5.35,.98,-13.59),(5.15,.78,-13.6),(4.98,1.05,-13.6)],.006,'dark')
portal('Imaging_Entry',-14,'DIAGNOSTICS','Imaging suite & patient preparation  ←')
print('FIRSTPASS: consultation equipment built',flush=True)

# Diagnostic gantry: a rounded industrial shell with an actual boolean bore.
body=box('CT_Gantry_Sculpted_Housing',(-4.3,1.46,-22.2),(2.72,2.72,1.05),'white',.3,8)
bpy.context.view_layer.objects.active=body;body.select_set(True)
for mod in list(body.modifiers):bpy.ops.object.modifier_apply(modifier=mod.name)
cutter=cylinder('Temporary_Bore_Cutter',(-4.3,1.5,-23.1),(-4.3,1.5,-21.3),.77,'bore',96)
boolean=body.modifiers.new('Precision circular imaging bore','BOOLEAN');boolean.operation='DIFFERENCE';boolean.solver='EXACT';boolean.object=cutter
bpy.context.view_layer.objects.active=body;bpy.ops.object.modifier_apply(modifier=boolean.name)
bpy.data.objects.remove(cutter,do_unlink=True)
bevel=body.modifiers.new('Bore edge radius','BEVEL');bevel.width=.045;bevel.segments=4
bevel=body.modifiers.new('Housing weighted normals','WEIGHTED_NORMAL');bevel.keep_sharp=True
# A lined bore continues through the housing; no flat disk masks the opening.
verts=[];faces=[];segments=96
for z in [-22.76,-21.64]:
    for i in range(segments):
        a=i*math.tau/segments;verts.append(tuple(T((-4.3+.766*math.cos(a),1.5+.766*math.sin(a),z))))
for i in range(segments):faces.append((i,(i+1)%segments,(i+1)%segments+segments,i+segments))
mesh=bpy.data.meshes.new('Imaging_Bore_Liner');mesh.from_pydata(verts,[],faces);mesh.update();obj=link(bpy.data.objects.new('Imaging_Bore_Liner',mesh),'bore')
for p in mesh.polygons:p.use_smooth=True
uv(obj)
ring('Imaging_Trim',(-4.3,1.5,-21.61),.827,.025,'violet',nu=96,nv=12)
ring('Imaging_Bore_Light',(-4.3,1.5,-21.63),.776,.008,'light',nu=96,nv=8)
box('Gantry_Control_Display',(-3.23,1.82,-21.643),(.19,.25,.025),'dark',.02)
box('Gantry_Control_LCD',(-3.23,1.84,-21.626),(.14,.14,.004),'display',.004)
for i,x in enumerate([-3.33,-3.25,-3.17]):cylinder('Gantry_Control_Button',(x,1.57,-21.64),(x,1.57,-21.62),.022,'red' if i==2 else 'metal',20)
for i in range(12):box('Gantry_Cooling_Vent',(-5.35+i*.19,2.56,-21.642),(.09,.007,.005),'muted',.001)
for x in [-5.53,-3.07]:
    for y in [.31,2.58]:cylinder('Gantry_Fixing',(x,y,-21.65),(x,y,-21.636),.009,'metal',12)
text('Gantry_Identifier','IMAGING 01',(-5.32,.72,-21.625),.052,'muted')
box('Gantry_Base',(-4.3,.14,-22.22),(2.5,.27,1.25),'bore',.065)
# Patient couch with a separate headrest, rails and hydraulic pedestal.
box('Scanner_Couch_Pedestal',(-4.3,.37,-20.15),(.48,.65,1.75),'bore',.065)
box('Scanner_Couch_Hydraulic',(-4.3,.64,-20.15),(.32,.15,1.35),'metal',.025)
box('Scanner_Patient_Table',(-4.3,.75,-19.95),(.73,.12,3.35),'fabric',.055,5)
box('Scanner_Headrest',(-4.3,.84,-21.03),(.53,.07,.39),'paper',.025)
for x in [-4.58,-4.02]:cylinder('Scanner_Table_Rail',(x,.66,-21.2),(x,.66,-18.5),.018,'steel',24)
cabinet('Imaging_Cabinet',(-5.8,0,-25.5))
box('Imaging_Console_Desk',(-6,.82,-19.5),(.9,.065,.65),'stone',.025)
monitor('Imaging_Workstation',(-6,.86,-19.5))
sign('Imaging_Suite_Sign',(-4.6,2.7,-25.85),'DIAGNOSTIC IMAGING','Patient preparation & scan suite',3.5)
sign('Hospital_Brand',(0,2.2,-25.85),'firstpass ai','The connected patient experience',2.8)
# Adjacent rooms add credible depth without adding extra walkthrough stages.
glazing('Care_Coordination_Glass',(-4.6,0,-10.1),4.3)
sign('Patient_Services_Sign',(-4.8,2.5,-13.85),'PATIENT SERVICES','Care coordination',2.5)
box('Patient_Services_Desk',(-4.7,.78,-12),(2,.07,.8),'oak',.035)
monitor('Care_Coordination_Workstation',(-4.9,.83,-12))
chair('Care_Coordination_Chair',(-4.5,0,-11))
glazing('Checkout_Glass',(4.8,0,-18.8),3.9)
sign('Checkout_Sign',(4.8,2.5,-25.85),'PHARMACY & BILLING','Collection and checkout',3.4)
cabinet('Checkout_Cabinet',(5.5,0,-25.5))
box('Checkout_Desk',(4.5,.85,-23.1),(3,.12,.9),'oak',.035)
monitor('Checkout_Workstation',(4.2,.93,-23.1))
print('FIRSTPASS: diagnostic suite built',flush=True)

exec(compile((ROOT/'assets/blender/hospital_detail_geometry.py').read_text(), 'hospital_detail_geometry.py', 'exec'))
if REFINED:
    exec(compile((ROOT/'assets/blender/hospital_refined_geometry.py').read_text(), 'hospital_refined_geometry.py', 'exec'))
if REFERENCE_EQUIPMENT:
    exec(compile((ROOT/'assets/blender/hospital_reference_equipment.py').read_text(), 'hospital_reference_equipment.py', 'exec'))

# Authoring lighting and camera action remain in the .blend, while web lighting
# is controlled by the existing Three.js rig. No lights/cameras enter the GLB.
world=bpy.data.worlds.new('Hospital_Daylight');world.use_nodes=True;world.node_tree.nodes['Background'].inputs['Color'].default_value=(.65,.73,.83,1);world.node_tree.nodes['Background'].inputs['Strength'].default_value=.4;scene.world=world
for i,z in enumerate([2,-6,-14,-22]):
    data=bpy.data.lights.new('Ceiling_Area_%d'%i,'AREA');data.energy=400;data.shape='RECTANGLE';data.size=3;data.size_y=1.2
    obj=bpy.data.objects.new(data.name,data);scene.collection.objects.link(obj);obj.location=T((1,3.25,z));obj.rotation_euler=(0,0,0)
for i,z in enumerate([0,-8,-16,-24]):
    data=bpy.data.lights.new('Window_Daylight_%d'%i,'AREA');data.energy=850;data.shape='RECTANGLE';data.size=3;data.size_y=2
    obj=bpy.data.objects.new(data.name,data);scene.collection.objects.link(obj);obj.location=T((6.6,2,z));direction=T((-1,-.5,0));obj.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
poses=[(0,(0,1.65,6),(-1.1,1.35,-2.8)),(.23,(.2,1.65,.8),(-1.8,1.3,-2.8)),(.36,(.2,1.65,-5),(4,1.35,-10.7)),(.53,(3.1,1.65,-8.7),(4.7,1.3,-11.7)),(.58,(3,1.65,-8.1),(.2,1.4,-13)),(.62,(.2,1.65,-8.2),(-2.9,1.4,-19)),(.70,(.2,1.65,-12.3),(-2.9,1.4,-19)),(.85,(-2.5,1.65,-17.4),(-4.3,1.4,-21.8)),(1,(-3.7,1.65,-18.5),(-4.3,1.4,-21.8))]
data=bpy.data.cameras.new('Patient_Walkthrough');data.lens=33.8;data.sensor_width=36;data.clip_start=.08;data.clip_end=140
cam=bpy.data.objects.new('Patient_Walkthrough',data);scene.collection.objects.link(cam);scene.camera=cam
for p,at,look in poses:
    frame=round(1+p*240);cam.location=T(at);cam.rotation_euler=(T(look)-T(at)).to_track_quat('-Z','Y').to_euler();cam.keyframe_insert('location',frame=frame);cam.keyframe_insert('rotation_euler',frame=frame)
scene.frame_end=241;scene.frame_set(1)
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=True
scene.render.resolution_x=1440;scene.render.resolution_y=960;scene.render.resolution_percentage=100
scene['firstpass_route']='Reception > OPD consultation > Diagnostics > existing journey cards'
scene['firstpass_coordinates']='Web x,height,depth -> Blender x,-depth,height; glTF Y-up preserves web route.'
scene['firstpass_asset_version']=VERSION
bpy.context.view_layer.update()
for obj in bpy.context.selected_objects:obj.select_set(False)
body.select_set(True);bpy.context.view_layer.objects.active=body
BLEND.parent.mkdir(parents=True,exist_ok=True);OUT.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(BLEND),check_existing=False)
print('FIRSTPASS: editable .blend saved; preparing material batches',flush=True)

# Evaluate bevels, booleans, text and curves in Blender, then batch by material.
# The editable authoring file above retains its individually named components.
web=bpy.data.collections.new('Web_Export');scene.collection.children.link(web)
deps=bpy.context.evaluated_depsgraph_get();groups={};component_count=0
for obj in list(model.objects):
    if obj.type not in {'MESH','CURVE','FONT','SURFACE'}:continue
    evaluated=obj.evaluated_get(deps)
    mesh=bpy.data.meshes.new_from_object(evaluated,preserve_all_data_layers=True,depsgraph=deps)
    if not mesh or not len(mesh.vertices):continue
    mesh.transform(obj.matrix_world)
    key=obj.data.materials[0].name if len(obj.data.materials) else 'Medical_Polymer'
    if key not in groups:groups[key]=bmesh.new()
    groups[key].from_mesh(mesh);bpy.data.meshes.remove(mesh);component_count+=1
for obj in bpy.context.selected_objects:obj.select_set(False)
triangles=0
for name,bm in groups.items():
    # V3 retains quads until normals are evaluated. Weighting the two triangles
    # of a lathed quad independently produces visible radial shading streaks.
    if not REFINED:bmesh.ops.triangulate(bm,faces=list(bm.faces))
    mesh=bpy.data.meshes.new('WEB_'+name);bm.to_mesh(mesh);bm.free();mesh.update()
    mesh.calc_loop_triangles();triangles+=len(mesh.loop_triangles)
    obj=bpy.data.objects.new('WEB_'+name,mesh);web.objects.link(obj);mesh.materials.append(bpy.data.materials[name]);obj.select_set(True)
    # BMesh batching preserves smoothing flags, but not evaluated custom normals.
    # Rebuild area-weighted normals so manufactured surfaces retain soft radii.
    normals=obj.modifiers.new('Web weighted surface normals','WEIGHTED_NORMAL');normals.keep_sharp=True
    obj['authoring_source']='Blender procedural geometry';obj['firstpass_material']=name
bpy.context.view_layer.objects.active=next(iter(web.objects))
bpy.ops.export_scene.gltf(filepath=str(OUT),export_format='GLB',use_selection=True,use_active_scene=True,export_yup=True,export_apply=True,export_animations=False,export_cameras=False,export_lights=False,export_extras=True,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_image_format='AUTO',export_keep_originals=False,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6,export_draco_position_quantization=18,export_draco_normal_quantization=12,export_draco_texcoord_quantization=14)
manifest={'generator':'Blender '+bpy.app.version_string,'version':VERSION,'source':'assets/blender/build_hospital_detailed.py','detail_source':'assets/blender/hospital_reference_equipment.py' if REFERENCE_EQUIPMENT else 'assets/blender/hospital_refined_geometry.py' if REFINED else 'assets/blender/hospital_detail_geometry.py','blend':str(BLEND.relative_to(ROOT)),'glb':str(OUT.relative_to(ROOT)),'components':component_count,'web_meshes':len(groups),'triangles':triangles,'bytes':OUT.stat().st_size,'route':['reception','opd','diagnostics'],'elapsed_seconds':round(time.time()-START,1)}
if REFERENCE_EQUIPMENT:
    manifest['equipment']={'bore_diameter_m':.86,'gantry_diameter_m':2.52,'table_occupied':False,'reference':'User-supplied CT photograph, 14 December 2026','people_meshes':[o.name for o in model.objects if any(s in o.name.lower() for s in ['human','person_','mannequin','patient_body','patient_torso','patient_skin'])]}
manifest_name='hospital-reference-manifest.json' if REFERENCE_EQUIPMENT else 'hospital-refined-manifest.json' if REFINED else 'hospital-detailed-manifest.json'
(ROOT/'assets/blender'/manifest_name).write_text(json.dumps(manifest,indent=2)+'\n')
print('FIRSTPASS_BUILD_COMPLETE '+json.dumps(manifest),flush=True)
