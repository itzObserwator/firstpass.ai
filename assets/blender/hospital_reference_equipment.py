"""V4: CT equipment refined against the user's supplied photograph, without people.
Executed after V3 by build_hospital_detailed.py -- --equipment-reference.
Original unbranded geometry; no photographic cutouts or human screen silhouettes.
"""

remove_prefix('CT_','Injector_')
M['scannerlight']=material('Scanner_Amber_Light','#ff922e',.28,emission=1.1)
cx,cy,cz=-4.3,1.36,-22.2

def smooth_lead(name, points, radius=.004, mat='rubber'):
    curve=bpy.data.curves.new(name,'CURVE');curve.dimensions='3D'
    curve.resolution_u=12;curve.bevel_depth=radius;curve.bevel_resolution=2
    spline=curve.splines.new('BEZIER');spline.bezier_points.add(len(points)-1)
    for point,co in zip(spline.bezier_points,points):
        point.co=T(co);point.handle_left_type='AUTO';point.handle_right_type='AUTO'
    return link(bpy.data.objects.new(name,curve),mat)

# The broad front face flows into a deeply recessed throat. The earlier
# flat annulus is replaced by 22 radial profile sections and a separate liner.
body=annular_shell('CT_Reference_Sculpted_Gantry',(cx,cy,cz),[
    (.431,-.48),(.436,-.55),(.57,-.59),(.91,-.60),(1.11,-.54),
    (1.22,-.41),(1.26,-.22),(1.26,.20),(1.245,.36),(1.21,.49),
    (1.16,.565),(1.08,.598),(.95,.610),(.82,.603),(.72,.579),
    (.64,.538),(.575,.477),(.523,.401),(.477,.314),(.447,.226),
    (.431,.134)],'white',segments=192)
annular_shell('CT_Reference_Inner_Cartridge',(cx,cy,cz),[
    (.430,-.48),(.430,.123),(.438,.157),(.45,.18),(.46,.15),(.46,-.48)],'bore',segments=160)
# Small barrel joins and recessed illumination make the bore's depth visible.
for depth in [-.42,-.17,.09]:
    ring('CT_Bore_Cartridge_Join',(cx,cy,cz+depth),.431,.002,'dark',nu=128,nv=6)
ring('CT_Bore_Entry_Diffuser',(cx,cy,cz+.168),.442,.004,'light',nu=160,nv=8)
ring('CT_Outer_Moulded_Reveal',(cx,cy,cz+.535),1.192,.0025,'seam',nu=192,nv=6)
ring('CT_Amber_Perimeter_Diffuser',(cx,cy,cz+.545),1.185,.006,'scannerlight',nu=192,nv=10)
ring('CT_Light_Inner_Bezel',(cx,cy,cz+.548),1.172,.003,'stone',nu=192,nv=6)

# The photographed machine has an asymmetric right service shell, rather
# than a perfect doughnut silhouette. Loft its manufactured cover in height.
sections=[(.17,.86,1.17,.48),(.31,.92,1.27,.53),(.68,1.04,1.30,.55),
          (1.16,1.095,1.30,.53),(1.65,1.04,1.23,.48),
          (2.05,.93,1.10,.40),(2.35,.76,.91,.25),(2.48,.65,.77,.12)]
verts=[];faces=[]
for height,inner,outer,depth in sections:
    for x,z in [(inner,depth),(outer,depth-.025),(outer,-.48),(inner,-.48)]:
        verts.append(tuple(T((cx+x,height,cz+z))))
for j in range(len(sections)-1):
    for k in range(4):faces.append((j*4+k,j*4+(k+1)%4,(j+1)*4+(k+1)%4,(j+1)*4+k))
faces += [(3,2,1,0),tuple(range((len(sections)-1)*4,len(sections)*4))]
mesh=bpy.data.meshes.new('CT_Service_Cover_Loft');mesh.from_pydata(verts,[],faces);mesh.update()
bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
cover=link(bpy.data.objects.new('CT_Asymmetric_Service_Cover',mesh),'white');uv(cover)
for p in mesh.polygons:p.use_smooth=True
mod=cover.modifiers.new('Cover edge tooling radius','BEVEL');mod.width=.015;mod.segments=4
mod=cover.modifiers.new('Service cover normals','WEIGHTED_NORMAL');mod.keep_sharp=True
smooth_lead('CT_Right_Service_Cover_Seam',[(cx+x-.006,y,cz+depth+.012) for y,x,_,depth in sections],.0032,'dark')
box('CT_Left_Equipment_Cheek',(cx-1.15,.66,cz-.06),(.30,1.15,.95),'white',.065,6)
box('CT_Bottom_Service_Plinthe',(cx,.155,cz-.01),(2.47,.25,1.14),'panel',.065,6)
box('CT_Recessed_Floor_Foot',(cx,.045,cz-.04),(2.55,.085,1.22),'dark',.04,5)
for px in [cx-1.04,cx-.7,cx+.7,cx+1.04]:
    faced_panel('CT_Base_Service_Hatch',(px,.17,cz+.573),.15,.10,.006,'panel')
    for sx in [-1,1]:screw('CT_Base_Captive_Screw',(px+sx*.055,.17,cz+.59),.004)

def interface_tablet(name,at):
    x,y,z=at
    # Recessed rear mount, rounded white bezel, screen glass and soft inset edge.
    box(name+'_Recess',(x,y,z-.018),(.282,.444,.030),'dark',.024,6)
    box(name+'_Bezel',(x,y,z),(.267,.426,.027),'white',.021,6)
    box(name+'_Glass',(x,y+.005,z+.017),(.229,.365,.004),'screen',.009)
    cylinder(name+'_Front_Camera',(x,y+.196,z+.015),(x,y+.196,z+.019),.003,'dark',12)
    # Diagrammatic controls only: no bodies, faces or patient information.
    box(name+'_App_Header',(x,y+.163,z+.021),(.213,.035,.001),'paper',.002)
    label(name+'_Header','POSITIONING',(x-.093,y+.158,z+.024),.015,'ink')
    box(name+'_Navigation',(x-.091,y-.014,z+.021),(.030,.284,.001),'panel',.001)
    for row in range(5):
        box(name+'_Nav_Icon',(x-.091,y+.103-row*.046,z+.024),(.012,.012,.001),'muted',.002)
    box(name+'_Main_Card',(x+.019,y+.054,z+.021),(.174,.157,.001),'paper',.002)
    # Top view of the machine as circles and a couch, never a human outline.
    for radius in [.040,.029]:ring(name+'_Equipment_Diagram',(x+.014,y+.068,z+.024),radius,.0017,'bore',nu=32,nv=5)
    box(name+'_Couch_Diagram',(x+.014,y+.023,z+.025),(.014,.050,.001),'muted',.002)
    for row in range(3):
        yy=y-.052-row*.035
        box(name+'_Control_Card',(x+.019,yy,z+.021),(.174,.028,.001),'paper',.002)
        label(name+'_Control_Label',['TABLE','HEIGHT','HOME'][row],(x-.054,yy-.004,z+.024),.011,'ink')
        box(name+'_Control_Value',(x+.069,yy,z+.025),(.030,.009,.001),'muted',.001)
    box(name+'_Bottom_Action',(x+.02,y-.164,z+.022),(.171,.023,.001),'sage',.002)
    label(name+'_Action_Label','READY',(x+.02,y-.168,z+.025),.012,'paper','CENTER')
    for dx in [-.10,.10]:screw(name+'_Mount_Fixing',(x+dx,y-.201,z+.016),.003)

for side in [-1,1]:
    px=cx+side*.89
    cylinder('CT_Console_Rear_Standoff',(px,1.79,cz+.55),(px,1.79,cz+.65),.04,'white',24)
    interface_tablet('CT_Touch_Console',(px,1.79,cz+.66))
    # The jog wheel has multiple concentric moulded parts and arrow markings.
    cylinder('CT_Jog_Control_Recess',(px,1.44,cz+.611),(px,1.44,cz+.642),.067,'panel',48)
    cylinder('CT_Jog_Control_Face',(px,1.44,cz+.642),(px,1.44,cz+.654),.059,'white',48)
    ring('CT_Jog_Control_Seam',(px,1.44,cz+.656),.050,.0017,'muted',nu=48,nv=6)
    cylinder('CT_Jog_Centre',(px,1.44,cz+.654),(px,1.44,cz+.661),.020,'panel',32)
    for dx,dy,character in [(0,.038,'+'),(0,-.042,'−'),(-.035,0,'‹'),(.035,0,'›')]:
        label('CT_Jog_Embossed_Arrow',character,(px+dx,1.435+dy,cz+.661),.016,'muted','CENTER')
    for i in range(3):
        xx=px-.060+i*.060
        cylinder('CT_Secondary_Key_Bezel',(xx,1.28,cz+.61),(xx,1.28,cz+.64),.017,'panel',24)
        cylinder('CT_Secondary_Key',(xx,1.28,cz+.64),(xx,1.28,cz+.648),.013,'white',24)
        box('CT_Secondary_Key_Mark',(xx,1.28,cz+.651),(.008,.0018,.001),'muted',0)
    cylinder('CT_Emergency_Stop_Surround',(px,1.15,cz+.60),(px,1.15,cz+.638),.027,'metal',32)
    cylinder('CT_Emergency_Stop_Cap',(px,1.15,cz+.638),(px,1.15,cz+.66),.019,'red',32)
    label('CT_Stop_Tiny_Label','STOP',(px,1.102,cz+.64),.015,'muted','CENTER')

# Small camera and communication grilles above the bore, with optical lens
# rings, status pin and physical speaker perforations.
box('CT_Patient_Camera_Housing',(cx,2.02,cz+.57),(.062,.11,.028),'dark',.015)
cylinder('CT_Positioning_Lens_Bezel',(cx,2.035,cz+.587),(cx,2.035,cz+.594),.017,'metal',28)
cylinder('CT_Positioning_Camera_Glass',(cx,2.035,cz+.595),(cx,2.035,cz+.598),.012,'screen',24)
for side in [-1,1]:
    for row in range(5):
        for col in range(6):
            px=cx+side*.145+(col-2.5)*.009;py=1.98+(row-2)*.009
            cylinder('CT_Intercom_Perforation',(px,py,cz+.572),(px,py,cz+.575),.0019,'muted',8)
label('CT_Upper_Identifier','firstpass',(cx,2.30,cz+.65),.075,'ink','CENTER')
label('CT_Upper_Subline','DIAGNOSTIC IMAGING',(cx,2.26,cz+.65),.018,'muted','CENTER')
# A small amber plate establishes an equipment identity without copying a brand.
box('CT_Asset_Amber_Plate',(cx+.85,1.005,cz+.64),(.33,.065,.005),'scannerlight',.003)
label('CT_Asset_Plate_Label','IMAGING / 01',(cx+.85,.996,cz+.647),.025,'ink','CENTER')
for side in [-1,1]:
    for row in range(18):
        box('CT_Side_Cooling_Grille',(cx+side*1.09,.42+row*.018,cz+.49),(.115,.005,.004),'muted',.001)
    for height in [.35,.69]:screw('CT_Service_Panel_Fixing',(cx+side*1.14,height,cz+.5),.0045)

# INTEGRATED INJECTOR: reference-style overhead post, pivoting swing arm,
# shaped dual-head cradle, touch console, barrel locks, tubing and coil.
ix=cx+1.88
box('CT_Injector_Post_Foot',(ix,.17,cz-.18),(.19,.25,.32),'white',.025)
cylinder('CT_Injector_Vertical_Post',(ix,.26,cz-.19),(ix,2.74,cz-.19),.031,'steel',32)
cylinder('CT_Injector_Cabinet_Bracket',(cx+1.17,1.42,cz-.19),(ix,1.42,cz-.19),.025,'metal',28)
cylinder('CT_Injector_Upper_Sleeve',(ix,2.05,cz-.19),(ix,2.74,cz-.19),.046,'white',32)
smooth_lead('CT_Injector_Overhead_Arm',[(ix,2.72,cz-.19),(ix-.02,2.87,cz-.18),
    (ix-.16,2.91,cz-.08),(ix-.30,2.87,cz+.11),(ix-.30,2.68,cz+.24)],.034,'white')
for at in [(ix,2.73,cz-.19),(ix-.30,2.68,cz+.24)]:uv_sphere('CT_Injector_Arm_Pivot',at,.045,'white',segments=24,rings=12)
cylinder('CT_Injector_Drop_Arm',(ix-.30,2.68,cz+.24),(ix-.30,2.25,cz+.54),.028,'metal',28)
box('CT_Injector_Head_Housing',(ix-.30,2.03,cz+.59),(.36,.47,.24),'white',.045,7)
box('CT_Injector_Head_Back_Cover',(ix-.30,2.03,cz+.445),(.34,.43,.035),'panel',.028)
box('CT_Injector_Display_Glass',(ix-.30,2.07,cz+.719),(.28,.30,.004),'screen',.012)
box('CT_Injector_UI_Header',(ix-.30,2.19,cz+.723),(.251,.032,.001),'paper',.002)
label('CT_Injector_UI_Title','INJECTOR',(ix-.415,2.185,cz+.727),.018,'ink')
for row in range(4):
    yy=2.13-row*.047
    box('CT_Injector_UI_Row',(ix-.30,yy,cz+.723),(.25,.035,.001),'paper',.002)
    label('CT_Injector_UI_Label',['SETUP','VOLUME','FLOW','STANDBY'][row],(ix-.412,yy-.006,cz+.727),.014,'ink')
    box('CT_Injector_UI_Status',(ix-.21,yy,cz+.727),(.036,.011,.001),'sage',.001)
for side in [-1,1]:
    px=ix-.30+side*.095
    cylinder('CT_Injector_Syringe_Cradle',(px,1.76,cz+.57),(px,1.76,cz+.82),.047,'white',32)
    cylinder('CT_Injector_Syringe_Barrel',(px,1.76,cz+.82),(px,1.76,cz+1.03),.034,'display',32)
    cylinder('CT_Injector_Syringe_Plunger',(px,1.76,cz+.815),(px,1.76,cz+.91),.017,'paper',24)
    for depth in [.83,.95]:ring('CT_Injector_Barrel_Lock',(px,1.76,cz+depth),.036,.004,'metal',nu=32,nv=6)
    cylinder('CT_Injector_Syringe_Nozzle',(px,1.76,cz+1.03),(px,1.76,cz+1.08),.010,'white',20)
    smooth_lead('CT_Injector_Delivery_Tube',[(px,1.76,cz+1.08),(px+.06,1.58,cz+1.13),
        (px+.03,1.16,cz+1.08),(px-.10,.97,cz+.98)],.0026,'display')
coil=[]
for i in range(241):
    t=i/240;a=t*math.tau*20
    coil.append((ix-.06+.012*math.cos(a),1.58-t*.46,cz+.73+.012*math.sin(a)))
tube('CT_Injector_Coiled_Control_Lead',coil,.0024,'paper')
smooth_lead('CT_Injector_Control_Lead_Loop',[(ix-.06,1.12,cz+.73),(ix-.12,.91,cz+.77),
    (ix-.23,.86,cz+.75),(ix-.30,1.03,cz+.68)],.003,'paper')

# EMPTY PATIENT COUCH: contoured shell, thin pad, removable head cradle,
# telescoping column, guide bars and service access. No patient is modelled.
box('CT_Couch_Floor_Base',(cx,.085,-19.92),(.86,.155,1.60),'white',.11,8)
box('CT_Couch_Recessed_Foot',(cx,.035,-19.92),(.72,.06,1.38),'dark',.06,6)
box('CT_Couch_Lift_Base',(cx,.34,-20.10),(.50,.48,.72),'white',.075,7)
for i in range(5):box('CT_Couch_Lift_Bellows',(cx,.27+i*.05,-20.10),(.49,.018,.70),'panel',.006)
for side in [-1,1]:
    px=cx+side*.22
    cylinder('CT_Couch_Guide_Rail',(px,.70,-21.75),(px,.70,-18.80),.019,'steel',32)
    box('CT_Couch_Linear_Carriage',(px,.69,-20.10),(.11,.10,.38),'metal',.018)
    for z in [-20.23,-19.97]:screw('CT_Carriage_Fixing',(px,.71,z),.004)
box('CT_Couch_Carbon_Cantilever',(cx,.783,-20.15),(.60,.042,3.18),'carbon',.09,7)
# A smooth swept white undertray tapers toward the imaging bore.
plan=[(cx-.28,-21.72),(cx+.28,-21.72),(cx+.35,-19.0),(cx+.32,-18.62),
      (cx+.23,-18.55),(cx-.23,-18.55),(cx-.32,-18.62),(cx-.35,-19.0)]
solid_plan('CT_Couch_Contoured_Undertray',plan,.715,.77,'white',.016)
box('CT_Couch_Empty_Positioning_Pad',(cx,.827,-20.11),(.535,.043,2.79),'curtain',.065,8)
for side in [-1,1]:
    smooth_lead('CT_Couch_Pad_Binding',[(cx+side*.253,.845,-21.42),(cx+side*.26,.845,-20.4),
                                     (cx+side*.26,.845,-19.0),(cx+side*.22,.845,-18.75)],.0018,'muted')
box('CT_Removable_Head_Cradle_Base',(cx,.888,-21.22),(.40,.075,.39),'white',.055,7)
for side in [-1,1]:
    support=box('CT_Head_Cradle_Side_Pad',(cx+side*.135,.945,-21.22),(.075,.105,.33),'panel',.027,6)
    support.rotation_euler.y=side*.10
box('CT_Head_Cradle_Central_Pad',(cx,.926,-21.22),(.22,.018,.29),'curtain',.025)
for z in [-19.45,-20.05]:
    box('CT_Unoccupied_Couch_Strap',(cx,.851,z),(.54,.005,.046),'paper',.003)
    box('CT_Couch_Strap_Clip',(cx+.22,.86,z),(.038,.015,.055),'panel',.006)
faced_panel('CT_Table_Service_Cover',(cx,.46,-19.72),.31,.27,.006,'white')
label('CT_Table_Service_Identifier','TABLE / 01',(cx,.48,-19.699),.022,'muted','CENTER')
for side in [-1,1]:screw('CT_Table_Service_Fastener',(cx+side*.12,.36,-19.69),.004)
box('CT_Table_Foot_Switch',(-3.63,.04,-19.53),(.21,.06,.16),'panel',.02)
for i in range(2):box('CT_Foot_Switch_Pedal',(-3.685+i*.105,.075,-19.53),(.077,.017,.11),'dark',.008)
smooth_lead('CT_Foot_Switch_Lead',[(-3.63,.05,-19.61),(-3.78,.025,-19.88),(-4.04,.10,-20.1)],.0045,'rubber')

scene['firstpass_equipment_reference']='User-supplied scanner photograph. Empty couch; no humans, mannequins, body silhouettes or photographic patient cutouts.'
scene['firstpass_equipment_bore_diameter_m']=.86
print('FIRSTPASS V4: reference-led CT housing, controls, integrated injector and empty couch complete',flush=True)
