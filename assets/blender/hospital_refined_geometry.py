"""V3 architectural/industrial modelling pass. Executed with the shared builder.
Run build_hospital_detailed.py -- --refined in a fresh background Blender.
All sizes use metres in (x, height, depth); research: docs/hospital-research-v3.md.
"""

# Restrained palette, with surface variation at a visible architectural scale.
M.update({
    'sage': material('Sage_Powdercoat', '#81938b', .63),
    'bronze': material('Satin_Bronze', '#9e8970', .38, .68),
    'navy': material('Clinical_Deep_Blue', '#344d63', .62),
    'clinicalfloor': material('Clinical_Seamless_Floor', '#bbc4c0', .78),
})

def shader(mat):
    return next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')

for key, tone, rough in [('paint','#e9e8e2',.86),('ceiling','#e3e3dc',.94),
                         ('panel','#c4c8c0',.73),('stone','#e1ded4',.4),
                         ('white','#e4e7e4',.36),('blue','#6c8293',.66),
                         ('bore','#76858d',.36)]:
    shader(M[key]).inputs['Base Color'].default_value=color(tone)
    shader(M[key]).inputs['Roughness'].default_value=rough

# 1K aggregate terrazzo, with varied polygonal chips, rather than a noisy grid.
# Maps are authored here; the existing CC0 oak maps are retained.
size=1024
yy,xx=np.mgrid[0:size,0:size]
aggregate=np.full((size,size,3),[.69,.70,.67],dtype=np.float32)
aggregate += rng.normal(0,.003,(size,size,1))
tones=[(.82,.81,.75),(.52,.56,.54),(.73,.73,.69),(.87,.86,.81),(.42,.47,.46)]
for i in range(4200):
    cx,cy=rng.uniform(0,size,2); radius=rng.uniform(1.0,5.0)
    xa=max(0,int(cx-radius-1));xb=min(size,int(cx+radius+2))
    ya=max(0,int(cy-radius-1));yb=min(size,int(cy+radius+2))
    u=(xx[ya:yb,xa:xb]-cx)/radius;v=(yy[ya:yb,xa:xb]-cy)/radius
    angle=rng.uniform(0,math.tau);a=u*math.cos(angle)+v*math.sin(angle);b=-u*math.sin(angle)+v*math.cos(angle)
    mask=(abs(a)+abs(b)*rng.uniform(.7,1.4)<1)&(abs(a)<.8)&(abs(b)<.8)
    patch=aggregate[ya:yb,xa:xb];patch[mask]=tones[i%len(tones)]
height=aggregate.mean(axis=2)
dx,dy=np.gradient(height)
normal=np.stack([-dx*.22,-dy*.22,np.ones_like(height)],axis=2)
normal/=np.linalg.norm(normal,axis=2)[:,:,None]
new_floor=(image('V3_Honed_Terrazzo_Albedo',aggregate),image('V3_Terrazzo_Normal',normal*.5+.5,True),
           image('V3_Terrazzo_Roughness',np.clip(.56+(height-.7)*.11,.48,.64),True))
for node in M['floor'].node_tree.nodes:
    if node.type=='TEX_IMAGE':
        for idx,old in enumerate(textures['Stone']):
            if node.image==old:node.image=new_floor[idx];break
# Fine coated upholstery, tiny surface relief and quiet blue-green colour.
fy,fx=np.mgrid[0:512,0:512]
micro=(np.sin(fx*2.4)*np.sin(fy*2.4))*.002
cloth=np.full((512,512,3),[.30,.40,.41])+micro[:,:,None]+rng.normal(0,.002,(512,512,1))
new_fabric=image('V3_Coated_Upholstery_Albedo',cloth)
for node in M['fabric'].node_tree.nodes:
    if node.type=='TEX_IMAGE' and node.image==textures['Fabric'][0]:node.image=new_fabric
    if node.type=='NORMAL_MAP':node.inputs['Strength'].default_value=.14

def solid_plan(name, points, bottom, top, mat, bevel=.008):
    n=len(points)
    verts=[tuple(T((x,y,z))) for y in [bottom,top] for x,z in points]
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    obj=link(bpy.data.objects.new(name,mesh),mat);uv(obj)
    if bevel:
        mod=obj.modifiers.new('Edge radius','BEVEL');mod.width=bevel;mod.segments=3
        mod=obj.modifiers.new('Surface normals','WEIGHTED_NORMAL');mod.keep_sharp=True
    return obj

def faced_panel(name, at, width, height, depth=.04, mat='white'):
    x,y,z=at
    box(name+'_Shadow',(x,y,z-.008),(width+.012,height+.012,depth),'dark',.012)
    box(name+'_Face',(x,y,z+.014),(width,height,.018),mat,.009)

# ARCHITECTURE: warmer entrance ceiling island, readable window reveals,
# concealed blind hardware, skirting and service details at patient eye level.
box('Reception_Ceiling_Raft',(-2,3.31,-1.3),(6.4,.12,7.1),'oak',.055,4)
for i in range(35):
    px=-5.04+i*.18
    box('Reception_Raft_Acoustic_Slat',(px,3.16,-1.3),(.045,.19,6.98),'oak',.007,2)
for px in [-4.3,-.7]:
    box('Raft_Recessed_Linear_Channel',(px,3.13,-1.3),(.095,.045,6.5),'dark',.009)
    box('Raft_Linear_Opal_Lens',(px,3.101,-1.3),(.055,.01,6.45),'warm',.005)
# Entrance ceiling stays above the camera and never blocks forward movement.
for pz in [4,0,-4,-8,-12,-16,-20,-24]:
    box('Window_Deep_Reveal',(6.81,1.92,pz),(.22,2.55,.10),'white',.008)
    box('Window_Blind_Cassette',(6.76,3.10,pz),(.18,.14,3.73),'white',.018)
    for row in range(6):
        blind=box('Window_Partial_Blind_Slat',(6.76,2.98-row*.065,pz),(.10,.018,3.70),'panel',.003,1)
        blind.rotation_euler.y=math.radians(18)
    for zz in [pz-1.7,pz+1.7]:
        cylinder('Blind_Ladder_Cord',(6.75,2.62,zz),(6.75,3.05,zz),.0025,'paper',8)
    # Trickle-vent case and mullion screw heads.
    box('Window_Vent_Cover',(6.70,.82,pz),(.08,.17,1.1),'metal',.009)
    for k in range(12):box('Window_Vent_Slot',(6.654,.82,pz-.48+k*.087),(.004,.07,.019),'dark',.001)
for z in [2,-2,-8,-12,-18,-23]:
    cylinder('Recessed_Sprinkler',(-.4,3.42,z),(-.4,3.46,z),.052,'white',24)
    cylinder('Sprinkler_Centre',(-.4,3.405,z),(-.4,3.425,z),.023,'metal',16)
    cylinder('Smoke_Sensor',(1.3,3.41,z),(1.3,3.45,z),.067,'white',32)
    for k in range(9):box('Smoke_Sensor_Vent',(1.25+k*.012,3.404,z),(.004,.004,.035),'muted',0)
# Geometric terrazzo expansion joints; soft brass datum signals room changes.
for z in [4.5,-1.5]:
    box('Terrazzo_Expansion_Joint',(0,.002,z),(13.7,.002,.004),'muted',0)
for x in [-4.5,1.5,5.7]:box('Terrazzo_Longitudinal_Joint',(x,.002,1.0),(.004,.002,13.7),'muted',0)
# Clinical zones get a quiet continuous sheet finish instead of lobby terrazzo.
box('Clinical_Seamless_Sheet_Floor',(0,.001,-16),(13.72,.004,19.8),'clinicalfloor',0)
remove_prefix('Threshold_Inlay')
for side in [-1,1]:
    box('Hygienic_Coved_Skirting',(side*6.83,.065,-9),(.08,.13,33.8),'panel',.035,5)

# RECEPTION: a bowed service counter with a genuinely hollow staff side.
remove_prefix('Curved_Reception_Joinery','Monolithic_Countertop','Recessed_Counter_Plinth',
              'Counter_Millwork_Flute','Counter_Shadow_Datum','Counter_Concealed_LED',
              'Reception_Desk_Plaque','Reception_Lowered_Service','Service_Ledge_Bracket')
def desk_outline(inset=0):
    width=4.5-inset*2
    front=[(-1.8-width/2+width*i/64,-2.8+.60+.30*math.sin(math.pi*i/64)-inset) for i in range(65)]
    back=[(-1.8+width/2-width*i/64,-2.8-.42+.16*math.sin(math.pi*i/64)+inset) for i in range(65)]
    return front+back
solid_plan('Reception_Bowed_Stone_Cap',desk_outline(-.045),1.025,1.095,'stone',.014)
# Front fascia is a curved solid strip; separate end returns expose construction.
front=desk_outline()[:65]
inner=[(x,z-.075) for x,z in reversed(front)]
solid_plan('Reception_Curved_Oak_Fascia',front+inner,.16,1.025,'oak')
for x in [-4.02,.42]:box('Reception_Joinery_End_Return',(x,.6,-2.71),(.10,.85,.98),'oak',.015)
solid_plan('Reception_Recessed_Kick',desk_outline(.10),.03,.15,'navy',.01)
for i in range(63):
    t=(i+1)/64;x=-4.05+4.5*t;z=-2.2+.30*math.sin(math.pi*t)
    rib=box('Reception_Solid_Oak_Reed',(x,.592,z+.015),(.018,.828,.026),'oak',.006,3)
    # Align each reed with the curved counter face.
    rib.rotation_euler.z=math.atan(.30*math.pi/4.5*math.cos(math.pi*t))
tube('Reception_Bronze_Shadow_Line',[(x,.985,z+.018) for x,z in front],.005,'bronze')
tube('Reception_Concealed_Toekick_Light',[(x,.155,z-.018) for x,z in front],.006,'warm')
box('Reception_Low_Accessible_Counter',(.72,.775,-2.42),(.95,.065,.83),'stone',.075,6)
box('Reception_Low_Counter_Support',(.99,.42,-2.72),(.12,.66,.42),'oak',.018)
faced_panel('Reception_Plaque',(-1.82,.63,-1.878),1.17,.31,.025,'stone')
label('Reception_Plaque_Title','RECEPTION',(-1.82,.65,-1.846),.087,'ink','CENTER')
label('Reception_Plaque_Subline','PATIENT SERVICES',(-1.82,.55,-1.844),.028,'muted','CENTER')
# Modest worktop accessories communicate scale at the approach.
for x in [-3.05,-1.15]:
    box('Reception_Writing_Inlay',(x,1.102,-2.03),(.54,.006,.25),'navy',.035)
    tube('Reception_Pen_Tether',[(x+.16,1.11,-2.05),(x+.24,1.115,-2.0),(x+.20,1.115,-1.96)],.0018,'dark')
    cylinder('Reception_Pen',(x+.10,1.115,-1.99),(x+.23,1.115,-1.95),.004,'steel',12)
    cylinder('Reception_Cable_Grommet',(x,1.096,-2.88),(x,1.102,-2.88),.027,'dark',24)
chair('Reception_Staff_Task_Chair',(-2.8,0,-4.1),0,True)
box('Reception_Staff_Worksurface',(-2.0,.76,-3.12),(3.6,.045,.40),'oak',.025)
# Recessed wall joinery, lower panels, small office objects and a concealed cove.
box('Feature_Wall_Top_Cove',(-4.3,3.20,-5.59),(4.2,.025,.075),'warm',.006)
for x in [-5.8,-5.05,-4.3,-3.55,-2.8]:
    box('Back_Counter_Drawer_Shadow',(x,.68,-5.014),(.69,.009,.006),'dark',.001)
    box('Back_Counter_Recessed_Pull',(x,.64,-5.002),(.23,.019,.014),'bronze',.005)
for i in range(7):
    box('Reception_File_Spine',(-3.56+i*.047,1.01,-5.22),(.037,.28,.21),'navy' if i%3 else 'paper',.003)
box('Reception_File_Bookend',(-3.63,.99,-5.22),(.025,.25,.24),'metal',.008)

# WAITING: replace box-shaped chairs with contoured shells and formed cushions.
remove_prefix('Waiting_Chair_','Waiting_Table','Patient_Information_Leaflet','Chair_Nonmarking_Glide')
def waiting_seat(name,at,turn,wide=False):
    before=set(model.objects);x,y,z=at;w=.73 if wide else .60
    # Lofted back shell varies width and sweeps rearward as it rises.
    verts=[];faces=[];rows=20;cols=24
    for j in range(rows+1):
        t=j/rows
        for i in range(cols+1):
            u=i/cols*2-1
            verts.append(tuple(T((x+u*(w*.49-.025*math.sin(t*math.pi)),y+.51+t*.45,
                                  z-.22-.095*t+.055*u*u))))
    for j in range(rows):
        for i in range(cols):
            a=j*(cols+1)+i;faces.append((a,a+1,a+cols+2,a+cols+1))
    mesh=bpy.data.meshes.new(name+'_Moulded_Back');mesh.from_pydata(verts,[],faces);mesh.update()
    ob=link(bpy.data.objects.new(name+'_Moulded_Back',mesh),'sage');uv(ob)
    for f in mesh.polygons:f.use_smooth=True
    mod=ob.modifiers.new('Moulded shell thickness','SOLIDIFY');mod.thickness=.018
    mod=ob.modifiers.new('Soft shell perimeter','BEVEL');mod.width=.009;mod.segments=3
    cushion=box(name+'_Back_Cushion',(x,y+.745,z-.227),(w-.08,.38,.073),'fabric',.035,6)
    cushion.rotation_euler.x=math.radians(-10)
    box(name+'_Seat_Cushion',(x,y+.47,z),(w-.035,.095,.56),'fabric',.044,7)
    box(name+'_Underseat_Shell',(x,y+.408,z),(w-.025,.04,.55),'sage',.022,4)
    # Wipe-out gap, seam piping, arm caps, bent tubular frame and glides.
    tube(name+'_Cushion_Piping',[(x-w*.44,y+.50,z-.20),(x-w*.44,y+.50,z+.21),
                               (x+w*.44,y+.50,z+.21),(x+w*.44,y+.50,z-.20)],.002,'muted')
    for side in [-1,1]:
        px=x+side*w*.49
        tube(name+'_Bent_Leg_Frame',[(px,y+.035,z+.22),(px,y+.36,z+.20),(px,y+.41,z-.18),
                                    (px,y+.06,z-.27)],.019,'metal')
        tube(name+'_Arm_Frame',[(px,y+.39,z+.17),(px,y+.65,z+.17),(px,y+.68,z-.24)],.017,'metal')
        box(name+'_Rounded_Arm_Cap',(px,y+.68,z-.015),(.072,.036,.39),'stone',.023,5)
        for zz in [z+.22,z-.27]:cylinder(name+'_Glide',(px,y+.009,zz),(px,y+.032,zz),.024,'rubber',16)
    for zz in [z-.15,z+.17]:cylinder(name+'_Crossbrace',(x-w*.46,y+.35,zz),(x+w*.46,y+.35,zz),.012,'metal',16)
    for obj in set(model.objects)-before:rotated(obj,at,turn)
for i,z in enumerate([1.15,-.05,-1.25,-2.45]):waiting_seat('Waiting_Seat_%02d'%i,(-5.72,0,z),math.pi/2, i==0)
# A second small waiting group faces reception without entering the corridor.
for i,x in enumerate([3.7,4.65,5.6]):waiting_seat('Lobby_Seat_%02d'%i,(x,0,-.6),-.15)
for x,z in [(-5.65,2.25),(6.15,.4)]:
    cylinder('Waiting_Side_Table_Top',(x,.48,z),(x,.52,z),.31,'stone',48)
    cylinder('Waiting_Side_Table_Column',(x,.06,z),(x,.48,z),.045,'bronze',24)
    cylinder('Waiting_Side_Table_Base',(x,.025,z),(x,.055,z),.22,'navy',40)
    for i in range(2):box('Waiting_Magazine',(x+.025*i,.524+i*.006,z),(.20,.004,.26),'paper',.002)
# Recessed hydration niche (public lobby) and wheelchair, both off the path.
faced_panel('Patient_Information_Totem',(3.6,1.35,-5.63),.70,1.4,.065,'navy')
label('Totem_Header','YOUR VISIT',(3.6,1.84,-5.58),.065,'paper','CENTER')
for i,(number,caption) in enumerate([('01','CHECK IN'),('02','CONSULTATION'),('03','DIAGNOSTICS')]):
    label('Totem_Stage',number,(3.36,1.58-i*.22,-5.575),.08,'paper')
    label('Totem_Destination',caption,(3.52,1.60-i*.22,-5.574),.037,'paper')
    box('Totem_Divider',(3.6,1.50-i*.22,-5.57),(.48,.002,.002),'muted',0)
label('Totem_Footer','PLEASE ASK IF YOU NEED HELP',(3.6,.87,-5.574),.023,'paper','CENTER')

def wheelchair(at):
    x,y,z=at
    for side in [-1,1]:
        px=x+side*.32
        ring('Wheelchair_Rear_Tyre',(px,y+.31,z-.14),.285,.023,'rubber',axis=(1,0,0),nu=48,nv=8)
        ring('Wheelchair_Push_Rim',(px+side*.033,y+.31,z-.14),.252,.008,'steel',axis=(1,0,0),nu=48,nv=6)
        for i in range(12):
            a=i*math.tau/12;cylinder('Wheelchair_Spoke',(px,y+.31,z-.14),
                 (px,y+.31+.275*math.sin(a),z-.14+.275*math.cos(a)),.0025,'steel',8)
        cylinder('Wheelchair_Hub',(px-.035,y+.31,z-.14),(px+.035,y+.31,z-.14),.03,'metal',20)
        tube('Wheelchair_Frame',[(px,y+.11,z+.3),(px,y+.41,z+.17),(px,y+.48,z-.22),(px,y+.93,z-.31)],.014)
        cylinder('Wheelchair_Castor',(px-.015,y+.085,z+.32),(px+.015,y+.085,z+.32),.065,'rubber',20)
        box('Wheelchair_Armrest',(px,y+.66,z),(.055,.038,.39),'dark',.018)
        box('Wheelchair_Footplate',(x+side*.16,y+.13,z+.48),(.23,.025,.20),'dark',.015)
        cylinder('Wheelchair_Push_Handle',(px,y+.94,z-.31),(px,y+.94,z-.46),.019,'rubber',16)
    box('Wheelchair_Seat',(x,y+.445,z),(.50,.025,.43),'navy',.025)
    box('Wheelchair_Back',(x,y+.69,z-.25),(.50,.43,.035),'navy',.025)
    for side in [-1,1]:cylinder('Wheelchair_Folding_Brace',(x-.28,y+.17,z+side*.16),(x+.28,y+.41,z-side*.16),.012)
wheelchair((5.8,0,-4.75))

# DOORS: leaf edge extrusion, tracks, closer covers, gaskets, manifestation dots.
for name,pz in [('OPD_Entry',-6),('Imaging_Entry',-14)]:
    for side in [-1,1]:
        px=side*2.7
        for xx in [px-.49,px+.49]:box(name+'_Leaf_Stile',(xx,1.49,pz+.185),(.027,2.92,.043),'metal',.006)
        for h in [.07,2.94]:box(name+'_Leaf_Rail',(px,h,pz+.185),(.99,.028,.045),'metal',.006)
        for i in range(7):
            cylinder(name+'_Manifestation_Dot',(px-.39+i*.13,1.24,pz+.178),
                     (px-.39+i*.13,1.24,pz+.186),.018,'paper',16)
        for h in [1.08,1.43]:
            cylinder(name+'_Handle_Standoff',(side*2.28,h,pz+.19),(side*2.28,h,pz+.27),.012,'metal',16)
        cylinder(name+'_Pull_Grip',(side*2.28,1.06,pz+.27),(side*2.28,1.45,pz+.27),.017,'steel',24)
    box(name+'_Presence_Sensor',(0,3.0,pz+.29),(.21,.052,.045),'dark',.015)
    box(name+'_Floor_Track',(0,.012,pz+.19),(4.35,.016,.025),'metal',.005)

# OPD: articulated wall diagnostics, storage organization, instrument trays,
# upholstery construction, cable loops and a mobile ultrasound workstation.
box('OPD_Headwall_Panel',(5.65,1.62,-13.77),(1.35,1.0,.06),'sage',.018)
box('OPD_Diagnostic_Dock',(5.65,1.76,-13.715),(.63,.24,.065),'white',.025)
for i,px in enumerate([5.43,5.87]):
    cylinder('OPD_Diagnostic_Handle',(px,1.60,-13.65),(px,1.82,-13.65),.022,'dark',24)
    uv_sphere('OPD_Diagnostic_Head',(px,1.88,-13.65),.055,'dark',scale=(1,1.25,.65))
    for j in range(35):
        # Coiled leads have real helical geometry.
        a=j*math.tau/5
        if j<34:
            b=(j+1)*math.tau/5
            cylinder('OPD_Diagnostic_Coil',(px+.014*math.cos(a),1.57-j*.008,-13.65+.014*math.sin(a)),
                     (px+.014*math.cos(b),1.57-(j+1)*.008,-13.65+.014*math.sin(b)),.0025,'rubber',8)
box('OPD_Cuff_Basket',(5.65,1.25,-13.66),(.28,.12,.12),'white',.024)
box('OPD_Pressure_Cuff',(5.65,1.3,-13.60),(.20,.08,.05),'navy',.025)
# Sanitizer, sharps box, glove cassettes, soap and folded towel edges.
for i,px in enumerate([3.07,3.38,3.69]):
    faced_panel('OPD_Glove_Box',(px,1.4,-13.35),.27,.16,.07,'white')
    box('OPD_Glove_Opening',(px,1.4,-13.30),(.12,.035,.004),'dark',.017)
    uv_sphere('OPD_Glove_Cuff',(px,1.37,-13.295),.034,'paper',scale=(1,.5,.12),segments=12,rings=6)
box('OPD_Sharps_Container',(4.27,1.21,-13.35),(.21,.28,.16),'panel',.025)
box('OPD_Sharps_Lid',(4.27,1.36,-13.35),(.23,.035,.18),'red',.014)
box('OPD_Sharps_Aperture',(4.27,1.38,-13.34),(.10,.006,.04),'dark',.009)
label('OPD_Sharps_Label','SHARPS',(4.2,1.23,-13.26),.023,'ink')
for px in [3.05,3.58,4.11]:
    box('OPD_Drawer_Reveal',(px,.67,-13.245),(.49,.007,.004),'dark',0)
    cylinder('OPD_Drawer_Pull',(px-.12,.63,-13.22),(px+.12,.63,-13.22),.007,'bronze',16)
for z in [-12.13,-12.67]:
    tube('Exam_Chair_Stitched_Edge',[(5.41,.739,z),(5.41,.747,z+.18),(6.07,.747,z+.18),(6.07,.739,z)],.0017,'muted')
box('Exam_Control_Handset',(6.17,.74,-12.1),(.055,.14,.025),'white',.013)
for i in range(3):box('Exam_Handset_Key',(6.17,.78-i*.033,-12.081),(.026,.017,.003),'muted',.006)
tube('Exam_Handset_Cable',[(6.17,.68,-12.1),(6.22,.49,-12.3),(6.07,.32,-12.5),(5.99,.5,-12.65)],.004,'rubber')
# Ultrasound cart: small form, caster forks, keys, knobs, probe and cables.
ux,uz=3.08,-11.75
box('Ultrasound_Weighted_Base',(ux,.14,uz),(.54,.10,.50),'white',.06,6)
for sx in [-1,1]:
    for sz in [-1,1]:
        px=ux+sx*.23;pz=uz+sz*.21
        box('Ultrasound_Caster_Fork',(px,.10,pz),(.055,.06,.06),'metal',.012)
        cylinder('Ultrasound_Caster_Tyre',(px-.025,.055,pz),(px+.025,.055,pz),.045,'rubber',20)
box('Ultrasound_Column',(ux,.60,uz),(.20,.85,.25),'panel',.045)
box('Ultrasound_Control_Deck',(ux,1.02,uz),(.59,.065,.43),'white',.055,6)
box('Ultrasound_Keyboard_Inlay',(ux,1.058,uz+.04),(.35,.005,.18),'muted',.015)
for row in range(3):
    for col in range(10):box('Ultrasound_Key',(ux-.15+col*.033,1.065,uz-.02+row*.047),(.023,.007,.025),'white',.003,1)
uv_sphere('Ultrasound_Trackball',(ux+.20,1.071,uz+.09),.025,'navy',scale=(1,.45,1))
for px in [ux-.22,ux-.14,ux+.13]:cylinder('Ultrasound_Encoder',(px,1.06,uz-.12),(px,1.083,uz-.12),.018,'steel',20)
cylinder('Ultrasound_Monitor_Arm',(ux,1.04,uz-.12),(ux,1.28,uz-.15),.022,'metal')
box('Ultrasound_Display_Frame',(ux,1.43,uz-.16),(.53,.36,.037),'dark',.026)
box('Ultrasound_Display_Glass',(ux,1.43,uz-.137),(.48,.31,.004),'screen',.006)
label('Ultrasound_Display_Title','IMAGING WORKSPACE',(ux-.21,1.54,uz-.131),.018,'paper')
for i in range(10):
    half=.03+i*.015
    box('Ultrasound_Illustrative_Sector',(ux,1.49-i*.019,uz-.131),(half*2,.009,.002),'muted' if i%2 else 'bore',.001)
box('Ultrasound_Probe_Holder',(ux+.34,.97,uz),(.10,.11,.10),'white',.02)
uv_sphere('Ultrasound_Probe',(ux+.34,1.10,uz),.033,'white',scale=(1,2.2,.8))
tube('Ultrasound_Probe_Lead',[(ux+.34,1.04,uz),(ux+.45,.58,uz+.11),(ux+.30,.40,uz+.13),(ux+.21,.75,uz)],.006,'rubber')
label('Ultrasound_Cart_Label','ULTRASOUND',(ux-.21,.92,uz+.235),.035,'ink')

# DIAGNOSTICS: new CT proportions, double skin, shallow bore and segmented
# service shell. ~0.86m bore instead of the old 1.5m MRI-like opening.
remove_prefix('CT_')
cx,cy,cz=-4.3,1.27,-22.2
body=annular_shell('CT_Refined_Main_Housing',(cx,cy,cz),[
    (.435,-.40),(.45,-.49),(.74,-.52),(.99,-.48),(1.13,-.33),
    (1.18,-.14),(1.18,.27),(1.14,.44),(1.04,.54),(.77,.60),
    (.51,.60),(.445,.51)],'white',segments=160)
annular_shell('CT_Inner_Bore_Cartridge',(cx,cy,cz),[
    (.430,-.40),(.430,.45),(.446,.51),(.466,.47),(.466,-.40)],'bore',segments=128)
annular_shell('CT_Separate_Front_Fascia',(cx,cy,cz),[
    (.465,.515),(.51,.615),(.77,.615),(1.03,.553),(1.05,.529),(.78,.585),(.52,.58)],'stone',segments=160)
ring('CT_Inner_Illuminated_Rim',(cx,cy,cz+.512),.446,.0055,'warm',nu=128,nv=8)
ring('CT_Front_Service_Gap',(cx,cy,cz+.555),1.025,.004,'seam',nu=128,nv=6)
ring('CT_Bore_Soft_Accent',(cx,cy,cz+.615),.535,.005,'violet',nu=128,nv=8)
box('CT_Lower_Service_Skirt',(cx,.29,cz),(1.94,.45,.92),'panel',.12,7)
box('CT_Floor_Mount',(cx,.065,cz-.04),(2.18,.12,1.18),'dark',.08,6)
for side in [-1,1]:
    px=cx+side*.86
    box('CT_Local_Control_Recess',(px,1.52,cz+.57),(.27,.39,.045),'dark',.031,5)
    box('CT_Control_Polymer_Surround',(px,1.52,cz+.593),(.25,.37,.024),'white',.026)
    box('CT_Local_Touch_Display',(px,1.57,cz+.609),(.198,.22,.004),'screen',.012)
    label('CT_UI_Status','POSITION',(px-.077,1.64,cz+.614),.020,'paper')
    for i in range(3):box('CT_UI_Fine_Row',(px,1.59-i*.039,cz+.615),(.14,.005,.001),'display',0)
    for i in range(3):
        cylinder('CT_Embossed_Motion_Key',(px-.065+i*.065,1.37,cz+.607),(px-.065+i*.065,1.37,cz+.619),.018,'muted',24)
        box('CT_Key_Marking',(px-.065+i*.065,1.37,cz+.622),(.012,.002,.001),'paper',0)
    cylinder('CT_Stop_Bezel',(px,1.22,cz+.60),(px,1.22,cz+.615),.029,'metal',28)
    cylinder('CT_Stop_Control',(px,1.22,cz+.615),(px,1.22,cz+.634),.021,'red',28)
    # Side panels follow the housing silhouette; radial seams divide service covers.
    pts=[]
    for i in range(32):
        a=(.18+side*.06)+i/31*.92
        pts.append((cx+side*1.165*math.cos(a),cy+1.165*math.sin(a),cz+.32))
    tube('CT_Segmented_Shell_Joint',pts,.003,'seam')
    for row in range(15):
        box('CT_Lower_Cooling_Louver',(cx+side*.82,.43+row*.024,cz+.52),(.17,.008,.005),'seam',.002)
    for h in [.46,2.05]:screw('CT_Captive_Service_Fastener',(cx+side*.70,h,cz+.53),.005)
box('CT_Top_Camera_Module',(cx,2.44,cz+.24),(.23,.07,.12),'white',.025)
cylinder('CT_Patient_Positioning_Lens',(cx,2.43,cz+.304),(cx,2.43,cz+.31),.018,'screen',28)
label('CT_Asset_Identifier','CT / 01',(cx-.96,.74,cz+.60),.048,'muted')
# Thin carbon-fibre cantilever; articulated pedestal and visible guide carriage.
box('CT_Table_Anchored_Base',(cx,.085,-19.9),(.86,.16,1.57),'panel',.12,7)
box('CT_Table_Lift_Housing',(cx,.37,-20.1),(.49,.49,.68),'white',.065,6)
for i in range(5):box('CT_Table_Bellows',(cx,.25+i*.058,-20.1),(.50,.021,.69),'bore',.008)
for side in [-1,1]:
    px=cx+side*.21
    cylinder('CT_Precision_Rail',(px,.69,-21.85),(px,.69,-18.81),.017,'steel',24)
    box('CT_Linear_Bearing',(px,.68,-20.25),(.10,.08,.36),'metal',.019)
box('CT_Couch_Carriage',(cx,.735,-20.15),(.57,.075,2.75),'white',.055,6)
box('CT_Carbon_Cantilever',(cx,.80,-20.23),(.60,.045,3.19),'carbon',.09,6)
box('CT_Positioning_Mattress',(cx,.838,-20.13),(.55,.035,2.80),'navy',.075,6)
for side in [-1,1]:
    tube('CT_Carbon_Edge_Bead',[(cx+side*.28,.812,z) for z in [-21.6,-20.8,-19.9,-18.8]],.004,'carbon')
box('CT_Removable_Head_Support',(cx,.89,-21.24),(.37,.085,.36),'white',.055,6)
for side in [-1,1]:box('CT_Head_Positioning_Pad',(cx+side*.12,.945,-21.24),(.065,.08,.30),'fabric',.03)
for z in [-19.4,-20.0]:
    box('CT_Patient_Support_Strap',(cx,.86,z),(.56,.008,.055),'panel',.004)
    box('CT_Strap_Buckle',(cx+.23,.87,z),(.044,.018,.065),'dark',.007)
box('CT_Couch_Foot_Control',(-3.65,.045,-19.55),(.22,.065,.16),'dark',.018)
tube('CT_Foot_Control_Cable',[(-3.65,.05,-19.6),(-3.78,.03,-19.9),(-4.05,.11,-20.1)],.005,'rubber')
# Radial reticle alignment markers: restrained, no invented medical readouts.
for x in [cx-.32,cx+.32]:
    box('CT_Positioning_Reticle',(x,cy,cz+.619),(.023,.003,.001),'muted',0)
label('CT_Manufacturer_Free_Label','DIAGNOSTIC IMAGING',(cx-.68,.40,cz+.539),.035,'ink')

# Diagnostic room construction: protected observation bay and control desk,
# supply cart, wall handrub, door safety plaque, no real patient information.
remove_prefix('Imaging_Observation_')
box('Imaging_Control_Partition',(-1.45,.42,-23.1),(.14,.84,4.9),'panel',.018)
box('Imaging_Control_Header',(-1.45,3.04,-23.1),(.14,.76,4.9),'paint',.015)
for z in [-25.49,-20.71]:box('Imaging_Control_Window_Jamb',(-1.45,1.74,z),(.18,1.84,.075),'metal',.012)
for y in [.87,2.64]:box('Imaging_Control_Window_Rail',(-1.45,y,-23.1),(.18,.075,4.85),'metal',.012)
box('Imaging_Control_Laminated_Glass',(-1.45,1.75,-23.1),(.016,1.68,4.72),'glass',0)
box('Imaging_Control_Worktop',(-.72,.78,-23.5),(1.1,.065,2.5),'stone',.03)
monitor('Imaging_Control_Console',(-.68,.82,-23.8),math.pi/2)
chair('Imaging_Control_Task_Chair',(.15,0,-23.7),math.pi/2,True)
faced_panel('Imaging_Entry_Safety_Plaque',(-2.78,1.75,-14.13),.40,.38,.025,'paper')
label('Imaging_Safety_Label','CONTROLLED AREA',(-2.78,1.83,-14.097),.027,'ink','CENTER')
label('Imaging_Safety_Subline','PLEASE WAIT FOR STAFF',(-2.78,1.65,-14.095),.019,'muted','CENTER')
# Hygienic panelling: measured joints give the back wall an assembled finish.
for x in [-6.6,-5.5,-4.4,-3.3,-2.2]:
    box('Imaging_Panel_Vertical_Reveal',(x,1.64,-25.794),(.007,3.18,.004),'seam',0)
box('Imaging_Back_Wall_Datum',(-4.4,1.06,-25.79),(4.4,.007,.004),'seam',0)
# Small fixed footplates provide visible anchorage rather than floating props.
for x in [-5.12,-3.48]:
    box('CT_Anchor_Footplate',(x,.016,-22.15),(.18,.025,.24),'steel',.015)
    for z in [-22.23,-22.07]:cylinder('CT_Anchor_Bolt',(x,.029,z),(x,.042,z),.011,'metal',12)

scene['firstpass_research']='NHS HBN 00-01; UC Davis interiors; BIFMA cleanability; Midmark casework; Siemens CT component references. See docs/hospital-research-v3.md.'
scene['firstpass_detail_pass']='V3: bowed open-back millwork, lofted seating shells, public wheelchair, oak acoustic raft, deeper window bays, clinical workstation, mechanically layered CT.'
print('FIRSTPASS V3: architectural and clinical detail pass complete',flush=True)
