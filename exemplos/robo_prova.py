"""Prova: um robozinho de brinquedo feito só com código no Blender (bpy), sem baixar modelo, imagem ou textura.

Uso (sem interface):
  blender -b -P exemplos/robo_prova.py -- --saida /tmp/robo --quadros 72 --res 1280x720 --amostras 48 [--motor CYCLES|BLENDER_EEVEE] [--still]
Gera PNGs numerados (ou um quadro só com --still). Junte em MP4 com ffmpeg.
"""
import bpy, sys, math, argparse

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--saida", default="/tmp/robo/q_")
ap.add_argument("--quadros", type=int, default=72)
ap.add_argument("--res", default="1280x720")
ap.add_argument("--amostras", type=int, default=48)
ap.add_argument("--motor", default="CYCLES")
ap.add_argument("--still", action="store_true")
ap.add_argument("--quadro", type=int, default=0, help="com --still: qual quadro (padrão 60%% do filme)")
a = ap.parse_args(argv)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- materiais (estilo vinil/massinha: base lisa, rugosidade média, cor saturada) ----------
def mat(nome, cor, rough=0.45, emit=None, forca=0.0, sss=0.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rough
    if "Subsurface Weight" in b.inputs: b.inputs["Subsurface Weight"].default_value = sss
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = forca
    return m

CORPO = mat("corpo", (0.93, 0.90, 0.84), 0.38, sss=0.08)    # creme de brinquedo
TELA = mat("tela", (0.02, 0.02, 0.03), 0.15)                 # vidro escuro do rosto
OLHO = mat("olho", (0.0, 0.0, 0.0), 0.3, emit=(0.55, 0.95, 1.0), forca=6.0)
DESTAQUE = mat("destaque", (0.98, 0.70, 0.08), 0.35)          # amarelo: a única cor forte
BORRACHA = mat("borracha", (0.05, 0.05, 0.06), 0.7)
MADEIRA = mat("madeira", (0.30, 0.16, 0.08), 0.5)
# veio da madeira: ruído esticado misturando dois tons
_n = MADEIRA.node_tree.nodes; _l = MADEIRA.node_tree.links
_tx = _n.new("ShaderNodeTexNoise"); _tx.inputs["Scale"].default_value = 3.0; _tx.inputs["Detail"].default_value = 8
_map = _n.new("ShaderNodeMapping"); _map.inputs["Scale"].default_value = (1, 18, 1)
_co = _n.new("ShaderNodeTexCoord"); _l.new(_co.outputs["Object"], _map.inputs["Vector"]); _l.new(_map.outputs["Vector"], _tx.inputs["Vector"])
_mix = _n.new("ShaderNodeValToRGB"); _mix.color_ramp.elements[0].color = (0.16, 0.08, 0.035, 1); _mix.color_ramp.elements[1].color = (0.42, 0.24, 0.11, 1)
_l.new(_tx.outputs["Fac"], _mix.inputs["Fac"]); _l.new(_mix.outputs["Color"], _n["Principled BSDF"].inputs["Base Color"])
MONITOR = mat("monitor", (0.0, 0.0, 0.0), 0.3, emit=(0.35, 0.55, 1.0), forca=2.5)
PAREDE = mat("parede", (0.20, 0.26, 0.25), 0.9)

def obj_ativo(m, nome):
    o = bpy.context.active_object; o.name = nome
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o

def bisel(o, larg=0.08, seg=6):
    mod = o.modifiers.new("bisel", "BEVEL"); mod.width = larg; mod.segments = seg
    return o

# ---------- robô ----------
raiz = bpy.data.objects.new("robo", None); sc.collection.objects.link(raiz)

bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.62)); corpo = obj_ativo(CORPO, "corpo")
corpo.scale = (0.62, 0.48, 0.52); bisel(corpo, 0.16, 8)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.245, 0.68)); tela = obj_ativo(TELA, "tela")
tela.scale = (0.48, 0.02, 0.32); bisel(tela, 0.05, 6)
olhos = []
for x in (-0.12, 0.12):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06, location=(x, -0.262, 0.70)); o = obj_ativo(OLHO, "olho")
    o.scale = (1, 0.3, 1.25); olhos.append(o)
bpy.ops.mesh.primitive_cylinder_add(radius=0.012, depth=0.22, location=(0, 0, 1.0)); obj_ativo(BORRACHA, "antena")
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.05, location=(0, 0, 1.13)); bola = obj_ativo(DESTAQUE, "bola")
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.3)); base = obj_ativo(DESTAQUE, "base")
base.scale = (0.5, 0.36, 0.08); bisel(base, 0.03, 4)
# eixo de verdade: barra que atravessa a base + dois suportes que descem da base até o eixo
bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=0.78, location=(0, 0.02, 0.17), rotation=(0, math.pi / 2, 0))
obj_ativo(BORRACHA, "eixo")
for x in (-0.2, 0.2):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 0.02, 0.225)); sup = obj_ativo(DESTAQUE, "suporte")
    sup.scale = (0.06, 0.1, 0.13); bisel(sup, 0.015, 3)
for o in list(sc.objects):
    if o.type == "MESH": o.parent = raiz
# rodas presas no eixo (encostam na mesa) e girando enquanto o robô anda
rodas = []
for x in (-0.33, 0.33):
    giro = bpy.data.objects.new("giro_roda", None); sc.collection.objects.link(giro)
    giro.parent = raiz; giro.location = (x, 0.02, 0.17); rodas.append(giro)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.15, depth=0.08, location=(0, 0, 0), rotation=(0, math.pi / 2, 0))
    r_ = obj_ativo(BORRACHA, "roda"); bisel(r_, 0.02, 3); r_.parent = giro
    bpy.ops.mesh.primitive_cylinder_add(radius=0.05, depth=0.1, location=(0, 0, 0), rotation=(0, math.pi / 2, 0))
    c_ = obj_ativo(DESTAQUE, "calota"); c_.parent = giro
    for k in range(3):  # raios amarelos na face de fora: é o que mostra a roda girando
        ang = k * 2 * math.pi / 3
        bpy.ops.mesh.primitive_cube_add(size=1, location=(math.copysign(0.042, x), 0.065 * math.cos(ang), 0.065 * math.sin(ang)),
                                        rotation=(ang, 0, 0))
        rr = obj_ativo(DESTAQUE, "raio"); rr.scale = (0.01, 0.022, 0.13); rr.parent = giro

# ---------- cenário: mesa de madeira e parede ----------
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, 0.02)); obj_ativo(MADEIRA, "mesa")
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 3.0, 3), rotation=(math.pi / 2, 0, 0)); obj_ativo(PAREDE, "parede")

bpy.ops.mesh.primitive_cube_add(size=1, location=(-0.4, 1.4, 1.2)); mon = obj_ativo(BORRACHA, "monitor_caixa")
mon.scale = (2.4, 0.08, 1.4); bisel(mon, 0.04, 3)
bpy.ops.mesh.primitive_plane_add(size=1, location=(-0.4, 1.35, 1.2), rotation=(math.pi / 2, 0, 0)); tl = obj_ativo(MONITOR, "monitor_tela")
tl.scale = (2.25, 1.25, 1)

# ---------- luz (amanhecer: chave quente lateral, preenchimento frio) ----------
def luz(tipo, loc, energia, cor, rot=(0, 0, 0), tam=1.0):
    d = bpy.data.lights.new(tipo, tipo); d.energy = energia; d.color = cor
    if tipo == "AREA": d.size = tam
    o = bpy.data.objects.new(tipo, d); o.location = loc; o.rotation_euler = rot; sc.collection.objects.link(o)
    return o
luz("AREA", (-3, -2, 3), 520, (1.0, 0.74, 0.5), (math.radians(55), 0, math.radians(-50)), 2.5)
luz("AREA", (3, -3, 2), 140, (0.65, 0.8, 1.0), (math.radians(60), 0, math.radians(45)), 3)
luz("AREA", (0, 2.5, 2.5), 120, (1.0, 0.9, 0.8), (math.radians(-60), 0, 0), 2)
sc.world = bpy.data.worlds.new("mundo"); sc.world.use_nodes = True
sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.05, 0.06, 0.08, 1)

# ---------- câmera na altura do robô, lente longa, foco raso ----------
cd = bpy.data.cameras.new("cam"); cd.lens = 55
cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.0; cd.dof.focus_object = corpo
cam = bpy.data.objects.new("cam", cd); sc.collection.objects.link(cam); sc.camera = cam
alvo = bpy.data.objects.new("alvo", None); sc.collection.objects.link(alvo); alvo.location = (0, 0, 0.6)
t = cam.constraints.new("TRACK_TO"); t.target = alvo; t.track_axis = "TRACK_NEGATIVE_Z"; t.up_axis = "UP_Y"

# ---------- animação: entra rolando, para, olha para a câmera, pisca ----------
N = a.quadros; sc.frame_start = 1; sc.frame_end = N; sc.render.fps = 24
def chave(o, attr, q, v):
    setattr(o, attr, v); o.keyframe_insert(attr, frame=q)
# entra de frente, em linha reta (frente = -Y local; rumo -97° aponta de (1.6,-0.2) para (0,0)), sem derrapar
chave(raiz, "location", 1, (1.6, -0.2, 0)); chave(raiz, "rotation_euler", 1, (0, 0, math.radians(-97)))
chave(raiz, "location", int(N * 0.55), (0, 0, 0)); chave(raiz, "rotation_euler", int(N * 0.55), (0, 0, math.radians(-97)))
# parado, gira no lugar para olhar a câmera
chave(raiz, "rotation_euler", int(N * 0.7), (0, 0, math.radians(8)))
chave(raiz, "rotation_euler", N, (0, 0, math.radians(-4)))
for g in rodas:  # roda gira o quanto anda: 1,61 m / raio 0,15 m
    chave(g, "rotation_euler", 1, (0, 0, 0)); chave(g, "rotation_euler", int(N * 0.55), (1.61 / 0.15, 0, 0))
chave(cam, "location", 1, (1.4, -5.2, 1.25)); chave(cam, "location", N, (0.5, -4.2, 1.0))
for o in olhos:  # piscada no fim
    for q, s in ((int(N * 0.7), 1.25), (int(N * 0.74), 0.12), (int(N * 0.78), 1.25)):
        o.scale = (1, 0.3, s); o.keyframe_insert("scale", frame=q)
chave(bola, "location", 1, (0, 0, 1.13)); chave(bola, "location", int(N * 0.6), (0, 0, 1.19)); chave(bola, "location", N, (0, 0, 1.13))

# ---------- render ----------
w, h = (int(x) for x in a.res.split("x"))
r = sc.render; r.resolution_x, r.resolution_y = w, h; r.resolution_percentage = 100
r.engine = a.motor
if a.motor == "CYCLES":
    sc.cycles.device = "CPU"; sc.cycles.samples = a.amostras; sc.cycles.use_denoising = False  # o Blender do apt não tem OIDN
    sc.cycles.max_bounces = 6
sc.view_settings.exposure = -0.3
r.filepath = a.saida; r.image_settings.file_format = "PNG"
sc.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in sc.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
if a.still:
    sc.frame_set(a.quadro or int(N * 0.6)); r.filepath = a.saida + "still.png"; bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
