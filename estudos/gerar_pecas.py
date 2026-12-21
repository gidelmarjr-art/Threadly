"""Gera as pecas provisorias do catalogo. Cada forma (moletom, camiseta...) vira uma malha
fechada (public/pecas/<forma>.glb) e cada cor vira duas texturas e uma foto recortada.
Uso: python gerar_pecas.py [nome]"""
import io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

AQUI = Path(__file__).parent; SAIDA = AQUI.parent / "public" / "pecas"
W, H = 1000, 1250; K = W / 400
LINHA = (240, 134, 28)
MOL = dict(src="moletom", flor=None, prof=34, neutra=True)
CAM = dict(src="camiseta", flor=None, prof=32, neutra=True)
CAL = dict(src="calca", flor=None, prof=30, neutra=False)
JAQ = dict(src="jaqueta", flor=None, prof=34, neutra=False)
PECAS = {
    "moletom-asfalto": MOL | dict(cor="#232324"), "moletom-mato": MOL | dict(cor="#5A6147"),
    "moletom-cimento": MOL | dict(cor="#A9AAAB"), "moletom-giz": MOL | dict(cor="#EDE8DC"),
    "moletom-noite": MOL | dict(cor="#232D42"), "moletom-ceu": MOL | dict(cor="#A9C2DE"),
    "moletom-vinho": MOL | dict(cor="#5A2430"), "moletom-terra": MOL | dict(cor="#59443A"),
    "camiseta-giz": CAM | dict(cor="#F6F3EC", contraste=1.1), "camiseta-asfalto": CAM | dict(cor="#2B2B2C", contraste=2.6),
    "camiseta-cimento": CAM | dict(cor="#A9AAAB", contraste=1.6), "camiseta-noite": CAM | dict(cor="#28344E", contraste=2.4),
    "calca-anil": CAL | dict(cor=None), "calca-asfalto": CAL | dict(cor="#38383A", contraste=1.15), "calca-giz": CAL | dict(cor="#E6DFCF", contraste=.55),
    "jaqueta-indigo": JAQ | dict(cor=None), "jaqueta-asfalto": JAQ | dict(cor="#2A2A2B", contraste=1.0), "jaqueta-areia": JAQ | dict(cor="#C9B491", contraste=.6),
}
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-6, None) ** (1 / 2.4) - .055)

def maior(m):
    l, n = nd.label(m); return l == 1 + int(np.argmax(nd.sum(m, l, range(1, n + 1))))

def mascara(a, neutra):
    bg = np.median(np.concatenate([a[:40].reshape(-1, 3), a[:, :40].reshape(-1, 3)]), 0)
    d = nd.gaussian_filter(np.abs(a - bg).max(2), 1.2)
    m = d > .13
    if neutra:
        ch = nd.gaussian_filter(a[..., 0] - a[..., 2], 2.5); m |= (ch < (bg[0] - bg[2]) * .5) & (d > .025)
    m = maior(nd.binary_opening(nd.binary_closing(m, iterations=2), iterations=3))
    furos, n = nd.label(~m)                       # fecha so furos pequenos (casas de botao)
    tam = nd.sum(~m, furos, range(1, n + 1))
    for i, t in enumerate(tam, 1):
        if t < 1500: m |= furos == i
    return nd.binary_erosion(m, iterations=4)

def flor(img, cx, cy, e):
    """Ramo bordado em ponto cheio: cada petala e uma serie de fios lado a lado."""
    S = 3; cam = Image.new("RGBA", (W * S, H * S)); d = ImageDraw.Draw(cam); rng = np.random.default_rng(4)
    p = lambda x, y: ((cx + x * e) * S, (cy + y * e) * S)
    def folha(x, y, ang, comp, larg):
        ux, uy = np.cos(ang), np.sin(ang)
        for t in np.linspace(.02, .98, int(comp * 1.0 * e) + 6):
            w = larg * np.sin(np.pi * t ** .8); bx, by = x + ux * comp * t, y + uy * comp * t
            for s in (-1, 1):
                v = rng.uniform(.74, 1.08) * (1.0 if s > 0 else .86)
                c = tuple(int(min(255, k * v)) for k in LINHA) + (255,)
                d.line([p(bx, by), p(bx + s * -uy * w + ux * 5, by + s * ux * w + uy * 5)], fill=c, width=max(2, int(1.7 * e ** .5 * S)))
    def haste(pts):
        P = np.array(pts, float); t = np.linspace(0, 1, 60)[:, None]
        q = (1 - t) ** 2 * P[0] + 2 * t * (1 - t) * P[1] + t ** 2 * P[2]
        for i in range(0, 58, 3):
            v = rng.uniform(.75, 1.0); d.line([p(*q[i]), p(*q[i + 2])], fill=tuple(int(k * v) for k in LINHA) + (255,), width=int(3.4 * e ** .5 * S))
    haste([(-62, 74), (-6, 48), (6, -6)]); haste([(4, 0), (36, -44), (78, -62)])
    for i in range(5): folha(2 + 7 * np.cos(i * 1.2566 - 1.57), 6 + 7 * np.sin(i * 1.2566 - 1.57), i * 1.2566 - 1.57, 42, 15)
    for x, y, a, c, l in [(78, -62, -.9, 24, 8), (78, -62, .1, 22, 7), (46, -44, -1.7, 26, 8), (-34, 62, 2.6, 26, 8), (-30, 60, 1.2, 28, 8)]: folha(x, y, a, c, l)
    d.ellipse([*p(-5, -1), *p(9, 13)], fill=(255, 205, 120, 255))
    cam = cam.resize((W, H), Image.LANCZOS); al = np.asarray(cam)[..., 3] / 255.
    somb = nd.gaussian_filter(np.roll(al, 3, 0), 2.5)[..., None] * .5
    b = np.asarray(img).astype(float) * (1 - somb); c = np.asarray(cam)[..., :3].astype(float); al = al[..., None]
    return Image.fromarray((b * (1 - al) + c * al).clip(0, 255).astype("uint8"))

def arco(a, b, c, n=40):
    t = np.linspace(0, 1, n)[:, None]; a, b, c = (np.array(v, float) for v in (a, b, c)); return ((1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c).tolist()
COSTAS = {  # costuras das costas; o segundo valor diz se e pesponto duplo
    "moletom": [(arco((345, 330), (505, 400), (665, 330)), False), ([(262, 992), (742, 992)], False)],
    "camiseta": [(arco((392, 205), (500, 240), (612, 205)), True), ([(262, 1040), (742, 1040)], True)],
    "calca": [([(322, 142), (690, 142)], True), ([(306, 205), (506, 262), (706, 205)], True), ([(506, 142), (506, 430)], True)] + [
        ([(m(338), 262), (m(462), 292), (m(452), 402), (m(396), 432), (m(334), 392), (m(338), 262)], True) for m in (lambda x: x, lambda x: 1012 - x)],
    "jaqueta": [(arco((262, 350), (506, 372), (750, 350)), True), ([(400, 364), (436, 1010)], True), ([(612, 364), (576, 1010)], True), ([(282, 1012), (734, 1012)], True)],
}
def costura(img, forma):
    """Vinco escuro com fio claro ao lado, na propria cor da peca."""
    S = 3; esc, cla = Image.new("L", (W * S, H * S)), Image.new("L", (W * S, H * S)); de, dc = ImageDraw.Draw(esc), ImageDraw.Draw(cla)
    for pts, duplo in COSTAS[forma]:
        de.line([(x * S, y * S) for x, y in pts], fill=255, width=2 * S, joint="curve")
        P = np.array(pts, float); seg = np.hypot(*np.diff(P, axis=0).T); ac = np.r_[0, np.cumsum(seg)]
        for k in ((7, 13) if duplo else (7,)):
            for d0 in np.arange(0, ac[-1] - 6, 9):
                a, b = ([np.interp(d, ac, P[:, j]) for j in (0, 1)] for d in (d0, d0 + 6))
                n = np.array([-(b[1] - a[1]), b[0] - a[0]]); n = n / (np.hypot(*n) + 1e-6) * k
                dc.line([((a[0] + n[0]) * S, (a[1] + n[1]) * S), ((b[0] + n[0]) * S, (b[1] + n[1]) * S)], fill=255, width=int(1.6 * S))
    f = lambda i, g: nd.gaussian_filter(np.asarray(i.resize((W, H), Image.LANCZOS)).astype(float) / 255, g)[..., None]
    b = np.asarray(img).astype(float); b = b * (1 - f(esc, .6) * .5) * (1 - f(esc, 5) * .35)
    return Image.fromarray((b + f(cla, .5) * (.28 * (255 - b) + 14)).clip(0, 255).astype("uint8"))

def webp(rgb):
    b = io.BytesIO(); Image.fromarray(rgb).save(b, "WEBP", quality=86, method=4); return b.getvalue()

FEITAS = set()
def gera(nome):
    o = PECAS[nome]
    a = np.asarray(Image.open(AQUI / "fontes" / f"{o['src']}.png").convert("RGB").resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    m = mascara(a, o["neutra"]); al = np.clip(nd.gaussian_filter(m.astype(np.float32), 1.3), 0, 1)
    L = a @ np.array([.2126, .7152, .0722], np.float32)
    if o["cor"]:
        c = lin(np.array([int(o["cor"][i:i + 2], 16) for i in (1, 3, 5)]) / 255)
        cor = srgb(c * np.clip(L / np.median(L[m]), .05, 1.35)[..., None] ** o.get("contraste", 1.8))
    else: cor = srgb(lin(a) * 1.25)
    rng = np.random.default_rng(1); g = nd.gaussian_filter(rng.normal(size=(H, W)), (1.3, .7)); g /= g.std()
    cor = np.clip(cor * (1 + g[..., None] * .028), 0, 1)
    # leva a cor da peca para alem da borda, para nao vazar o fundo no recorte
    idx = nd.distance_transform_edt(~nd.binary_erosion(m, iterations=3), return_distances=False, return_indices=True); cor = cor[idx[0], idx[1]]
    frente = Image.fromarray((cor * 255).astype("uint8"))
    if o["flor"]: frente = flor(frente, *o["flor"])
    mf = m.astype(np.float32); peso = nd.gaussian_filter(mf, 26) + 1e-4
    costas = np.dstack([nd.gaussian_filter(cor[..., i] * mf, 26) / peso for i in range(3)]) * (1 + g[..., None] * .035)
    costas = Image.fromarray((np.clip(costas, 0, 1) * 255).astype("uint8"))
    costas = costura(costas, o["src"])
    caixa = np.argwhere(m); (y0, x0), (y1, x1) = caixa.min(0), caixa.max(0)
    for sub in ("cor", "frente"): (SAIDA / sub).mkdir(parents=True, exist_ok=True)
    (SAIDA / "cor" / f"{nome}-frente.webp").write_bytes(webp(np.asarray(frente))); (SAIDA / "cor" / f"{nome}-costas.webp").write_bytes(webp(np.asarray(costas)))
    foto = frente.copy(); foto.putalpha(Image.fromarray((al * 255).astype("uint8")))
    foto.crop((x0, y0, x1 + 1, y1 + 1)).save(SAIDA / "frente" / f"{nome}.webp", quality=88, method=5)
    print(nome, "razao", round((x1 - x0) / (y1 - y0), 3))
    if o["src"] in FEITAS: return
    FEITAS.add(o["src"])
    # volume
    dist = nd.distance_transform_edt(m); R = 46 * K
    z = np.sqrt(np.clip(1 - (1 - np.clip(dist / R, 0, 1)) ** 2, 0, 1)) * o["prof"] * K
    z = nd.gaussian_filter(z, 7) * nd.gaussian_filter(mf, 2)
    Ls = np.where(m, L, np.median(L[m])); dob = nd.gaussian_filter(Ls, 5) - nd.gaussian_filter(Ls, 32)
    zf = z + np.clip(dob / .06, -1, 1) * 5.5 * K * .5 * np.clip(dist / 30, 0, 1)
    NX, NY = 104, 130; xs = np.linspace(0, W - 1, NX); ys = np.linspace(0, H - 1, NY); X, Y = np.meshgrid(xs, ys)
    # vertices logo fora da peca sao puxados para o contorno, com profundidade zero: frente e costas se fecham ali
    mb = np.pad(maior(nd.gaussian_filter(mf, 2.5) > .5)[2:-2, 2:-2], 2); _, prox = nd.distance_transform_edt(~mb, return_indices=True)
    yi, xi = Y.round().astype(int), X.round().astype(int); dentro = mb[yi, xi]
    cel = dentro[:-1, :-1] | dentro[:-1, 1:] | dentro[1:, :-1] | dentro[1:, 1:]
    fora = ~dentro; ex, ey = prox[1][yi, xi], prox[0][yi, xi]
    dirx, diry = X - ex, Y - ey; nd_ = np.hypot(dirx, diry) + 1e-6; dirx, diry = dirx / nd_, diry / nd_
    X = np.where(fora, ex, X); Y = np.where(fora, ey, Y)
    am = lambda f: nd.map_coordinates(f, [Y, X], order=1)
    prims = []; blob = bytearray(); views = []; accs = []
    def por(arr, alvo, tipo, ct, passo=0, norm=False, lim=None):
        while len(blob) % 4: blob.append(0)
        by = arr.tobytes(); v = dict(buffer=0, byteOffset=len(blob), byteLength=len(by), target=alvo)
        if passo: v["byteStride"] = passo
        views.append(v); blob.extend(by); ac = dict(bufferView=len(views) - 1, componentType=ct, count=len(arr), type=tipo)
        if norm: ac["normalized"] = True
        if lim is not None: ac |= dict(min=lim.min(0).tolist(), max=lim.max(0).tolist())
        accs.append(ac); return len(accs) - 1
    cxm, cym = (x0 + x1) / 2, (y0 + y1) / 2; esc = 1 / (y1 - y0)
    for lado, zz in ((1, am(zf)), (-1, am(z) * .8)):
        zz = np.where(fora, 0, zz)
        P = np.stack([(X - cxm) * esc, -(Y - cym) * esc, lado * zz * esc], -1)
        dx = np.gradient(P, axis=1); dy = np.gradient(P, axis=0); N = np.cross(dy, dx) * 1.0
        N *= np.where((N[..., 2:] * lado) < 0, -1, 1); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
        N = np.where(fora[..., None], np.stack([dirx, -diry, np.full_like(X, lado * .35)], -1), N); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
        UV = np.stack([X / (W - 1), Y / (H - 1)], -1)
        i = np.arange(NX * NY).reshape(NY, NX); A, B, C, D = i[:-1, :-1], i[:-1, 1:], i[1:, :-1], i[1:, 1:]
        ok = cel
        F = np.concatenate([np.stack([A, C, B], -1)[ok], np.stack([B, C, D], -1)[ok]])
        if lado < 0: F = F[:, ::-1]
        us, inv = np.unique(F, return_inverse=True); sel = lambda q: q.reshape(-1, q.shape[-1])[us]
        # atributos compactados (KHR_mesh_quantization)
        p16 = np.round(sel(P) * 32767).astype("<i2"); p4 = np.pad(p16, ((0, 0), (0, 1))); n8 = np.pad(np.round(sel(N) * 127).astype("i1"), ((0, 0), (0, 1)))
        at = dict(POSITION=por(p4, 34962, "VEC3", 5122, 8, True, p16.astype(int)), NORMAL=por(n8, 34962, "VEC3", 5120, 4, True), TEXCOORD_0=por(np.round(sel(UV) * 65535).astype("<u2"), 34962, "VEC2", 5123, 4, True))
        prims.append(dict(attributes=at, indices=por(inv.reshape(-1).astype("<u2"), 34963, "SCALAR", 5123), material=0 if lado > 0 else 1))
    while len(blob) % 4: blob.append(0)
    g = dict(asset=dict(version="2.0", generator="threadly"), extensionsUsed=["KHR_mesh_quantization"], extensionsRequired=["KHR_mesh_quantization"], scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name=o["src"])], meshes=[dict(primitives=prims)],
             materials=[dict(name="frente"), dict(name="costas")], accessors=accs, bufferViews=views, buffers=[dict(byteLength=len(blob))])
    j = json.dumps(g, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
    SAIDA.mkdir(parents=True, exist_ok=True)
    (SAIDA / f"{o['src']}.glb").write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(j) + len(blob)) + struct.pack("<I4s", len(j), b"JSON") + j + struct.pack("<I4s", len(blob), b"BIN\0") + bytes(blob))

for n in sys.argv[1:] or PECAS: gera(n)
