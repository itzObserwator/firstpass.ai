"""Research-led architectural/clinical detail pass, executed by the V2 builder.
Own geometry, informed by primary healthcare references in docs/hospital-research.md.
"""
def remove_prefix(*prefixes):
    for o in list(model.objects):
        if any(o.name.startswith(p) for p in prefixes):bpy.data.objects.remove(o,do_unlink=True)

def uv_sphere(name,at,r,mat='white',scale=(1,1,1),segments=24,rings=12):
    mesh=bpy.data.meshes.new(name);bm=bmesh.new()
    bmesh.ops.create_uvsphere(bm,u_segments=segments,v_segments=rings,radius=r)
    bm.to_mesh(mesh);bm.free();o=link(bpy.data.objects.new(name,mesh),mat);o.location=T(at)
    o.scale=(scale[0],scale[2],scale[1])
    for f in mesh.polygons:f.use_smooth=True
    uv(o);return o

def screw(name,at,r=.006):
    x,y,z=at;cylinder(name,(x,y,z),(x,y,z+.003),r,'steel',12)
    box(name+'_Slot',(x,y,z+.004),(r*1.1,.0015,.001),'dark',0)

def label(name,content,at,size=.06,mat='ink',align='LEFT'):
    o=text(name,content,at,size,mat,align);o.data.extrude=.00025;return o

# Distinct finish families make scale and construction legible.
M.update({
 'ceiling':material('Acoustic_Ceiling','#f3f3ed',.96),
 'panel':material('Pale_Stone_Wall','#d6d6cf',.78),
 'blue':material('Hospital_Blue','#536da1',.52),
 'seam':material('Panel_Shadow_Reveal','#697477',.84),
 'carbon':material('Carbon_Fibre_Table','#34464e',.34,.22),
 'warm':material('Indirect_Light','#fff6e7',.4,emission=1.2),
})
# Fine architectural layers: new suspended ceiling, grids, coves, wall joints.
remove_prefix('Ceiling_Panels','Ceiling_Rail','Ceiling_Crossrail','LED_Housing','LED_Diffuser')
box('Ceiling_Void',(0,3.62,-9),(14,.12,34),'seam',0)
# 1200x1200 modules have tiny joints rather than oversized metallic bars.
for i in range(12):
    for j in range(28):
        px=-6.6+i*1.2;pz=7.2-j*1.2
        box('Acoustic_Ceiling_Tile',(px,3.49,pz),(1.19,.045,1.19),'ceiling',.004,1)
for side in [-1,1]:
    box('Perimeter_Shadow_Gap',(side*6.76,3.38,-9),(.28,.13,33.8),'seam',.006)
    box('Perimeter_Cove_Diffuser',(side*6.65,3.375,-9),(.065,.018,33.7),'warm',.006)
for pz in [3,-1.8,-6.6,-11.4,-16.2,-21,-24.6]:
    for px in [-1.8,3.6]:
        box('Recessed_Light_Trim',(px,3.454,pz),(1.12,.035,.38),'white',.025)
        box('Prismatic_Light_Lens',(px,3.432,pz),(1.04,.008,.30),'light',.013)
        for strip in range(5):box('Lens_Microprism',(px,3.426,pz-.12+strip*.06),(1.02,.003,.004),'paper',.001)
# Column wraps and a continuous hygienic wall datum.
for pz in [-5.8,-13.9,-25.7]:
    for px in [-6.76,6.76]:
        box('Structural_Column',(px,1.7,pz),(.38,3.4,.48),'panel',.035)
        box('Column_Skirting',(px,.08,pz),(.39,.16,.49),'bore',.02)
for side in [-1,1]:
    for pz in [3,0,-3,-6,-9,-12,-15,-18,-21,-24]:
        box('Wall_Impact_Liner',(side*6.84,.57,pz),(.026,.98,2.96),'panel',.008)
        box('Wall_Protection_Top',(side*6.81,1.09,pz),(.018,.018,2.96),'metal',.005)
# Narrow transverse floor transition strips, not decorative speed lines.
for pz in [-6.1,-14.1]:box('Threshold_Inlay',(0,.004,pz),(4.14,.006,.025),'metal',0)

# RECEPTION: bespoke curved counter instead of a beveled block.
remove_prefix('Reception_Counter_Core','Reception_Stone_Worktop','Reception_Recessed_Plinth','Reception_Underlight','Oak_Slat_Shadow','Reception_Brand','Lobby_Welcome','Reception_Workstation')
# Closed quarter-rounded millwork footprint, extruded with a real recessed kick.
def counter_profile(name,height,depth,mat,at_y):
    pts=[]
    # Rounded rectangle plan (x/depth), accurately segmented, then extruded.
    w=3.95;d=depth;r=.34
    for cx,cz,start in [(-w/2+r,-d/2+r,math.pi),(w/2-r,-d/2+r,math.pi*1.5),(w/2-r,d/2-r,0),(-w/2+r,d/2-r,math.pi*.5)]:
        for i in range(13):
            a=start+i/12*math.pi/2;pts.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    verts=[tuple(T((-1.8+x,at_y+y,-2.8+z))) for y in [-height/2,height/2] for x,z in pts]
    n=len(pts);faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    for i in range(n):faces.append((i,(i+1)%n,(i+1)%n+n,i+n))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();o=link(bpy.data.objects.new(name,mesh),mat);uv(o)
    # Correct normals for this custom solid regardless of source polygon ordering.
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    bevel=o.modifiers.new('Joinery edge easing','BEVEL');bevel.width=.009;bevel.segments=3
    for p in mesh.polygons:p.use_smooth=True
    normal=o.modifiers.new('Counter area weighted normals','WEIGHTED_NORMAL');normal.keep_sharp=True
    return o
counter_profile('Curved_Reception_Joinery',.91,1.28,'oak',.55)
counter_profile('Monolithic_Countertop',.065,1.38,'stone',1.045)
counter_profile('Recessed_Counter_Plinth',.12,1.10,'dark',.08)
# Real vertical inlays on the curved front and horizontal service reveal.
for i in range(34):
    px=-3.43+i*.099;box('Counter_Millwork_Flute',(px,.55,-2.154),(.012,.82,.013),'seam',.004,2)
box('Counter_Shadow_Datum',(-1.8,.97,-2.148),(3.30,.018,.018),'dark',.004)
box('Counter_Concealed_LED',(-1.8,.15,-2.153),(3.30,.014,.012),'warm',.004)
# Lower service ledge makes the desk feel usable at patient scale.
box('Reception_Lowered_Service',(-.02,.76,-2.45),(.9,.065,.72),'stone',.08,6)
for x in [-.28,.24]:box('Service_Ledge_Bracket',(x,.56,-2.73),(.035,.34,.16),'metal',.01)
sign('Reception_Desk_Plaque',(-1.8,.61,-2.132),'RECEPTION','Appointments & patient services',1.75)
# Layered feature wall, long acoustic slats and raised Firstpass lettering.
box('Reception_Feature_Backboard',(-4.25,1.72,-5.72),(4.35,3.25,.12),'panel',.015)
for i in range(41):box('Reception_Acoustic_Batten',(-6.34+i*.105,1.72,-5.638),(.034,3.02,.05),'oak',.007)
box('Reception_Sign_Panel',(-4.3,2.2,-5.57),(3.4,.96,.04),'stone',.055)
label('Reception_Raised_Brand','firstpass ai',(-5.68,2.25,-5.538),.29,'ink')
label('Reception_Brand_Subline','CONNECTED PATIENT SERVICES',(-5.66,1.98,-5.536),.069,'muted')
box('Reception_Brand_Accent',(-5.83,2.26,-5.526),(.045,.36,.018),'violet',.01)
box('Back_Counter',(-4.3,.83,-5.2),(3.75,.075,.56),'stone',.035)
for i in range(5):
    x=-5.8+i*.75;box('Reception_Storage_Cabinet',(x,.41,-5.27),(.73,.78,.48),'white',.02)
    cylinder('Cabinet_Pull',(x+.24,.58,-5.011),(x+.24,.70,-5.011),.007)
# Smaller screen rotated away from the patient's sightline.
monitor('Reception_Frontdesk_Terminal',(-2.75,1.08,-2.94),math.pi*.85)
# Tablet, printer and ticket slot, with screen layers instead of opaque blocks.
box('Reception_Printer',(-5.12,.99,-5.13),(.42,.24,.30),'white',.025)
box('Printer_Output_Slot',(-5.12,.95,-4.971),(.30,.025,.012),'dark',.003)
box('Printer_Paper_Output',(-5.12,.93,-4.90),(.25,.002,.14),'paper',0)
box('Checkin_Tablet_Mount',(-.6,1.16,-2.7),(.16,.08,.14),'metal',.025)
box('Checkin_Tablet_Bezel',(-.6,1.34,-2.7),(.27,.35,.02),'dark',.024)
box('Checkin_Tablet_LCD',(-.6,1.34,-2.686),(.23,.30,.003),'display',.005)
for i in range(4):box('Tablet_Illustrative_Row',(-.6,1.43-i*.055,-2.681),(.17,.012,.002),'muted',.001)
# Waiting seating: contoured cushions, open wipe-out gaps, foot glides and stitching.
for o in list(model.objects):
    if o.name.startswith('Waiting_Chair_') and any(s in o.name for s in ['_Seat','_Back']):
        o.modifiers['Manufactured edge radii'].segments=8
for i,z in enumerate([-.4,-1.45,-2.5,-3.55]):
    cylinder('Waiting_Chair_Crossrail',(-5.9,.27,z-.23),(-5.9,.27,z+.23),.014)
    for x in [-5.94,-5.46]:
        for zz in [z-.23,z+.23]:cylinder('Chair_Nonmarking_Glide',(x,.018,zz),(x,.04,zz),.024,'rubber',16)
# Tissue and sanitation station remain off the route.
box('Sanitiser_Backplate',(-2.45,1.27,-5.73),(.19,.36,.018),'metal',.015)
box('Touchfree_Dispensers',(-2.45,1.28,-5.69),(.13,.25,.095),'white',.025)
box('Sanitiser_Sensor',(-2.45,1.18,-5.634),(.05,.025,.003),'dark',.002)

# WAYFINDING: smaller layered plaques, soffit tracks and door construction.
for name in ['OPD_Entry','Imaging_Entry']:
    # Existing portals remain in place; adding believable seals/track covers.
    pz=-6 if name=='OPD_Entry' else -14
    box(name+'_Sliding_Track_Cover',(0,3.05,pz+.19),(4.33,.14,.16),'white',.015)
    for side in [-1,1]:
        box(name+'_Door_Seal',(side*2.18,1.47,pz+.16),(.015,2.91,.03),'rubber',.002)
        box(name+'_Door_Kickplate',(side*2.70,.20,pz+.18),(.92,.26,.014),'metal',.015)
        box(name+'_Door_Activation',(side*2.35,1.16,pz+.25),(.11,.11,.025),'steel',.012)
        screw(name+'_Activation_Fixing',(side*2.35,1.16,pz+.266))
    # Plaques no longer float like enormous blocks in the doorway.
    for o in list(model.objects):
        if o.name.startswith(name+'_Wayfinding'):
            o.location.z+=.14

# OPD: material-layered casework, upper cupboards, human-scaled equipment.
remove_prefix('OPD_Workstation','Exam_Couch_','Exam_Paper_','Exam_Task_Lamp_')
# Screen arm puts the monitor to one side, keeping conversation sightlines open.
monitor('OPD_Shared_Display',(5.25,.82,-10.8),-.50)
# Visible cable management and power sockets.
tube('Desk_Monitor_Cable',[(5.25,.83,-10.85),(5.2,.55,-11.0),(5.48,.3,-11.02)],.006,'dark')
box('Consult_Desk_Deskmat',(4.55,.815,-10.58),(.48,.004,.36),'blue',.015)
box('Illustrative_Consult_Folder',(4.38,.824,-10.5),(.21,.003,.29),'paper',.002)
label('Consult_Folder_Label','PATIENT NOTES',(4.31,.826,-10.34),.012,'muted')
# Upper storage and backsplash with joints, hinges and realistic pull hardware.
remove_prefix('OPD_Room_Sign')
sign('Consultation_Room_Plaque',(5.4,2.65,-13.85),'CONSULTATION 01','Outpatient care',1.9)
box('Clinical_Backsplash',(3.55,1.12,-13.58),(1.83,.42,.035),'panel',.012)
for i in range(3):
    x=2.97+i*.58;box('OPD_Upper_Casework',(x,2.05,-13.63),(.56,.77,.32),'oak',.02)
    box('OPD_Upper_Door',(x,2.05,-13.45),(.54,.73,.025),'white',.01)
    cylinder('Upper_Cabinet_Pull',(x+.17,1.84,-13.42),(x+.17,2.01,-13.42),.007)
# Paper towel, glove dispenser and pedal bin; the sink is visually explicit.
for i,x in enumerate([4.6,4.95]):
    box('Wall_Dispenser',(x,1.28,-13.67),(.26,.32,.12),'white',.025)
    box('Dispenser_Window',(x,1.28,-13.602),(.10,.12,.003),'display',.005)
box('Paper_Towel_Edge',(4.6,1.08,-13.59),(.18,.13,.002),'paper',.004)
box('Clinical_Pedal_Bin',(2.80,.28,-13.18),(.33,.5,.30),'white',.045)
box('Pedal_Bin_Lid',(2.80,.55,-13.18),(.36,.035,.33),'metal',.025)
box('Pedal_Bin_Pedal',(2.80,.065,-12.99),(.14,.025,.10),'dark',.012)
# Powered examination couch: moulded pedestal, layered upholstery and hardware.
box('Exam_Chair_Floor_Base',(5.74,.08,-12.65),(.75,.13,1.34),'dark',.12,8)
box('Exam_Chair_Lift_Housing',(5.74,.30,-12.65),(.56,.38,.92),'white',.09,8)
for i in range(3):box('Lift_Telescoping_Section',(5.74,.39+i*.055,-12.65),(.53-i*.035,.052,.86-i*.035),'panel',.025)
box('Exam_Chair_Undertray',(5.74,.57,-12.52),(.76,.085,1.58),'white',.07,8)
box('Exam_Chair_Seat_Cushion',(5.74,.67,-12.24),(.75,.13,.89),'fabric',.09,8)
back=box('Exam_Chair_Reclined_Back',(5.74,.88,-13.03),(.75,.14,.87),'fabric',.085,8);back.rotation_euler.x=math.radians(-26)
box('Exam_Chair_Head_Cushion',(5.74,1.09,-13.38),(.57,.10,.34),'fabric',.055,6)
box('Exam_Chair_Paper',(5.74,.739,-12.27),(.60,.002,.85),'paper',.001)
for side in [-1,1]:
    x=5.74+side*.39;cylinder('Patient_Support_Rail',(x,.65,-12.52),(x,.88,-12.52),.022)
    cylinder('Exam_Arm_Support',(x,.88,-12.9),(x,.88,-12.08),.026)
    box('Exam_Arm_Pad',(x,.9,-12.36),(.10,.045,.57),'fabric',.045)
    cylinder('Exam_Hinge_Cover',(x-.018,.63,-12.85),(x+.018,.63,-12.85),.065,'metal',28)
box('Exam_Chair_Foot_Control',(5.15,.05,-11.92),(.21,.07,.16),'dark',.03)
tube('Foot_Control_Cable',[(5.15,.06,-12),(5.31,.04,-12.4),(5.5,.12,-12.6)],.006,'rubber')
# Articulating examination lamp with actual pivots and a lens bezel.
for a,b in [((6.45,.1,-12.6),(6.45,1.36,-12.6)),((6.45,1.36,-12.6),(6.09,1.65,-12.7)),((6.09,1.65,-12.7),(5.91,1.68,-12.6))]:cylinder('Exam_Lamp_Articulated_Arm',a,b,.017)
for at in [(6.45,1.36,-12.6),(6.09,1.65,-12.7)]:uv_sphere('Exam_Lamp_Pivot',at,.035,'white')
uv_sphere('Exam_Lamp_Head',(5.91,1.66,-12.6),.11,'white',scale=(1,.35,1))
cylinder('Exam_Lamp_Lens',(5.91,1.62,-12.6),(5.91,1.625,-12.6),.08,'light',32)

# DIAGNOSTICS: replace square gantry with a purpose-built annular industrial form.
remove_prefix('CT_Gantry_Sculpted_Housing','Imaging_Bore_Liner','Imaging_Trim','Imaging_Bore_Light','Gantry_Control_','Gantry_Cooling_','Gantry_Fixing','Gantry_Identifier','Gantry_Base','Housing_Fixing','Scanner_','CT_','Imaging_Workstation','Imaging_Console_Desk')
# Lathed shell profile (radius, depth), including its inner bore. Inspired by
# CT equipment silhouettes, without copying branding or proprietary controls.
def annular_shell(name,at,profile,mat='white',segments=128):
    x,y,z=at;verts=[];faces=[]
    for radius,depth in profile:
        for i in range(segments):
            a=i*math.tau/segments;verts.append(tuple(T((x+radius*math.cos(a),y+radius*math.sin(a),z+depth))))
    for j in range(len(profile)):
        k=(j+1)%len(profile)
        for i in range(segments):n=(i+1)%segments;faces.append((j*segments+i,j*segments+n,k*segments+n,k*segments+i))
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
    obj=link(bpy.data.objects.new(name,mesh),mat);uv(obj)
    for f in mesh.polygons:f.use_smooth=True
    return obj
body=annular_shell('CT_Annular_Gantry',(-4.3,1.5,-22.2),[(.78,-.53),(.82,-.58),(1.13,-.59),(1.32,-.50),(1.40,-.32),(1.42,.24),(1.37,.47),(1.25,.57),(.87,.58),(.79,.48)])
# Front face is +depth toward the patient; shadow reveals expose shell thickness.
annular_shell('CT_Recessed_Bore',(-4.3,1.5,-22.2),[(.765,-.50),(.765,.40),(.785,.49),(.805,.43),(.805,-.50)],'bore')
ring('CT_Front_Reveal',(-4.3,1.5,-21.635),1.27,.008,'seam',nu=128,nv=8)
ring('CT_Ambient_Trim',(-4.3,1.5,-21.616),1.285,.011,'violet',nu=128,nv=10)
ring('CT_Bore_Light',(-4.3,1.5,-21.712),.79,.006,'light',nu=128,nv=8)
box('CT_Rear_Service_Pedestal',(-4.3,.21,-22.4),(2.63,.40,.95),'panel',.16,8)
box('CT_Equipment_Foot',(-4.3,.065,-22.4),(2.77,.11,1.12),'dark',.1,6)
# Front-mounted tablets have UI lines and recessed rubber keys.
for side in [-1,1]:
    x=-4.3+side*.98
    box('CT_Tablet_Mount',(x,2.04,-21.57),(.30,.38,.07),'white',.036)
    box('CT_Tablet_Glass',(x,2.04,-21.526),(.25,.32,.006),'screen',.012)
    box('CT_Tablet_UI_Header',(x,2.16,-21.52),(.20,.024,.002),'display',.002)
    for i in range(4):box('CT_Tablet_UI_Row',(x,2.09-i*.045,-21.519),(.16,.008,.002),'muted',.001)
    for i in range(3):cylinder('CT_Tactile_Control',(x-.065+i*.065,1.78,-21.56),(x-.065+i*.065,1.78,-21.531),.016,'metal',20)
    screw('CT_Tablet_Fixing',(x-.12,1.88,-21.528))
# Patient-positioning camera and small indicator are visible, not oversized.
box('CT_Positioning_Camera',(-4.3,2.88,-21.78),(.25,.09,.10),'white',.026)
cylinder('CT_Camera_Lens',(-4.3,2.87,-21.72),(-4.3,2.87,-21.716),.018,'screen',24)
# Radial service joints and cooling grilles on the outer shell.
for side in [-1,1]:
    x=-4.3+side*1.26
    for row in range(12):box('CT_Service_Grille',(x,.46+row*.034,-21.575),(.055,.012,.006),'seam',.003)
    for y in [.40,2.52]:screw('CT_Panel_Fastener',(x,y,-21.79),.007)
label('CT_Equipment_Label','IMAGING 01',(-5.35,.46,-21.724),.058,'muted')
# Replace the old generic couch with a shaped carbon-fibre table, sliding rails,
# a telescoping pedestal and removable positioning accessories.
remove_prefix('Patient_Table','Table_','Imaging_Pillow','Imaging_Table','Couch_')
box('CT_Couch_Floor_Base',(-4.3,.09,-19.9),(.95,.15,1.55),'panel',.15,7)
box('CT_Couch_Lift_Column',(-4.3,.43,-20.12),(.58,.66,.70),'white',.09,7)
for i in range(4):box('CT_Lift_Bellows',(-4.3,.27+i*.09,-20.12),(.59,.025,.71),'bore',.01)
for x in [-4.55,-4.05]:
    cylinder('CT_Linear_Guide',(x,.78,-21.65),(x,.78,-18.75),.022,'steel',24)
box('CT_Couch_Sliding_Carriage',(-4.3,.80,-20.03),(.66,.10,2.65),'white',.065,6)
box('CT_Carbon_Fibre_Couch',(-4.3,.91,-20.05),(.68,.055,3.15),'carbon',.13,8)
box('CT_Couch_Thin_Mattress',(-4.3,.955,-20.0),(.62,.045,2.84),'fabric',.10,8)
box('CT_Patient_Head_Cradle',(-4.3,1.02,-21.1),(.44,.11,.36),'white',.09,6)
for side in [-1,1]:box('CT_Head_Support',(-4.3+side*.14,1.08,-21.1),(.08,.11,.32),'fabric',.03)
box('CT_Emergency_Stop_Bezel',(-3.98,.61,-19.83),(.06,.08,.10),'white',.01)
cylinder('CT_Emergency_Stop',(-3.94,.62,-19.83),(-3.92,.62,-19.83),.023,'red',20)
# A mobile injector trolley: articulated dual barrel, cradle, tubing and casters.
for i in range(5):
    a=i*math.tau/5;px=-6.1+.32*math.cos(a);pz=-21+.32*math.sin(a)
    cylinder('Injector_Base_Spoke',(-6.1,.13,-21),(px,.09,pz),.022)
    cylinder('Injector_Castor',(px-.02,.065,pz),(px+.02,.065,pz),.045,'rubber',16)
cylinder('Injector_Stand',(-6.1,.12,-21),(-6.1,1.35,-21),.036)
cylinder('Injector_Articulated_Arm',(-6.1,1.35,-21),(-5.84,1.57,-21),.035,'white',24)
box('Injector_Control_Head',(-5.85,1.63,-21),(.35,.25,.30),'white',.055,6)
for x in [-5.95,-5.77]:
    cylinder('Injector_Barrel',(x,1.72,-20.99),(x,1.72,-20.70),.045,'display',28)
    ring('Injector_Barrel_Collar',(x,1.72,-20.91),.047,.005,'metal',axis=(0,0,1),nu=24,nv=6)
    tube('Injector_Clear_Line',[(x,1.72,-20.7),(x+.06,1.45,-20.6),(x+.04,.9,-20.7)],.0035,'display')
# The imaging room has a wall finish, storage and control-room observation window.
box('Imaging_Accent_Wall',(-4.5,1.7,-25.83),(4.4,3.3,.04),'blue',.015)
for x in [-6.6,-2.4]:box('Imaging_Wall_Edge_Reveal',(x,1.7,-25.8),(.015,3.2,.014),'seam',.001)
for yy in [.99,2.41]:box('Imaging_Observation_Frame',(-1.45,yy,-24.5),(.08,.05,2.0),'metal',.01)
for zz in [-25.48,-23.52]:box('Imaging_Observation_Frame',(-1.45,1.7,zz),(.08,1.46,.05),'metal',.01)
box('Imaging_Observation_Glass',(-1.45,1.7,-24.5),(.012,1.36,1.88),'glass',0)
# Room-side safety/services with restrained labels.
box('Imaging_Status_Plaque',(-1.9,2.6,-14.14),(.22,.11,.025),'white',.01)
box('Imaging_Status_Indicator',(-1.9,2.6,-14.12),(.17,.04,.008),'violet',.008)
# Casework detail repeated in the diagnostic prep area.
for x in [-5.9,-5.38,-4.86]:
    box('Imaging_Upper_Storage',(x,2.2,-25.63),(.50,.65,.28),'white',.018)
    cylinder('Imaging_Cabinet_Pull',(x+.15,2.0,-25.47),(x+.15,2.14,-25.47),.007)
print('FIRSTPASS: detailed architecture, reception, consultation and imaging rebuild complete',flush=True)
