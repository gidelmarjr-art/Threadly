"""Gera as texturas do site: malha (moletom e camiseta) e as lavagens do jeans. Uso: python tecidos.py, na raiz do projeto (precisa de pillow, numpy e scipy)."""
import io, json, struct
from pathlib import Path
import numpy as np, scipy.ndimage as nd
from PIL import Image, ImageDraw
SAIDA = Path("public/pecas/tecido"); SAIDA.mkdir(parents=True, exist_ok=True); rng = np.random.default_rng(7)

def imagens(forma):
    b = Path(f"estudos/modelos/{forma}/original.glb").read_bytes(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 28 + n
    f = lambda i: (lambda v: Image.open(io.BytesIO(b[o + v.get("byteOffset", 0):][:v["byteLength"]])).convert("RGB"))(j["bufferViews"][j["images"][i]["bufferView"]])
    return f(0), f(2)

def malha():
    n = 512; y, x = np.mgrid[0:n, 0:n] / n; u = (x * 32) % 1; v = y * 40 + np.abs(u - .5) * 1.1
    fio = np.sin(u * 2 * np.pi - np.pi / 2) * .5 + np.sin(v * 2 * np.pi) * .35
    pelo = nd.gaussian_filter(rng.normal(size=(n, n)), 1.1, mode="wrap") * 2.2 + nd.gaussian_filter(rng.normal(size=(n, n)), 3, mode="wrap") * 3
    h = fio + pelo * .55; dx = np.roll(h, 1, 1) - np.roll(h, -1, 1); dy = np.roll(h, 1, 0) - np.roll(h, -1, 0)
    N = np.dstack([dx * .5, dy * .5, np.ones_like(h)]); N /= np.linalg.norm(N, axis=2, keepdims=True)
    Image.fromarray(((N * .5 + .5) * 255).round().astype("uint8")).save(SAIDA / "malha-normal.webp", quality=88, method=6)
    m = nd.gaussian_filter(rng.normal(size=(n, n)), (2.2, .7), mode="wrap") + nd.gaussian_filter(rng.normal(size=(n, n)), (.7, 1.6), mode="wrap"); m /= m.std()
    Image.fromarray((234 + m * 9 + fio * 4).clip(0, 255).astype("uint8")).convert("RGB").save(SAIDA / "malha-cor.webp", quality=80, method=6)

def sem_marca(cor, nor):
    """Apaga da calca o emblema, a etiqueta e o texto dos botoes. Medidas em 1500 avos da textura."""
    k = cor.width / 1500; q = lambda *v: tuple(round(x * k) for x in v)
    for im in (cor, nor):  # o bolso esquerdo, liso, cobre o emblema
        im2 = im.crop(q(888, 1222, 1005, 1345)); mas = Image.new("L", im2.size, 0); ImageDraw.Draw(mas).rounded_rectangle([12, 12, im2.width - 12, im2.height - 12], 40, fill=255)
        im.paste(im2, q(1143, 1222), Image.fromarray(nd.gaussian_filter(np.asarray(mas).astype(float), 8).astype("uint8")))
    d, e = ImageDraw.Draw(cor), ImageDraw.Draw(nor)
    d.rectangle(q(1283, 1128, 1500, 1212), fill="#c9bda2"); e.rectangle(q(1283, 1128, 1500, 1212), fill=(128, 128, 255))
    for x, y, r in ((107, 1200, 47), (1365, 1293, 76)):
        d.ellipse(q(x - r, y - r, x + r, y + r), fill="#9a6a48"); e.ellipse(q(x - r, y - r, x + r, y + r), fill=(128, 128, 255))
    return cor, nor

def tinge(im, alvo, gama, linha=.9):
    """Troca a cor do jeans e guarda a trama. Pespontos e metais, que sao quentes, ficam como estao."""
    a = np.asarray(im).astype(float) / 255; L = a @ [.299, .587, .114]; quente = nd.gaussian_filter(((a[..., 0] - a[..., 2]) > .07).astype(float), .8)[..., None] * linha
    ref = np.median(L[(a[..., 2] - a[..., 0]) > 0]); al = np.array([int(alvo[i:i + 2], 16) for i in (1, 3, 5)]) / 255
    novo = al * (np.maximum(L, .01) / ref)[..., None] ** gama
    return Image.fromarray(((novo * (1 - quente) + a * quente).clip(0, 1) * 255).astype("uint8"))

malha()
cor, nor = sem_marca(*imagens("calca"))
CAL = {"anil": ("#7189a6", .85), "asfalto": ("#303033", .8), "giz": ("#ddd3c0", .3)}
JAQ = {"indigo": ("#323b4d", .7), "asfalto": ("#2f2f31", .8), "areia": ("#c2ae8a", .3)}
for forma, c, n, L in (("calca", cor, nor, CAL), ("jaqueta", *imagens("jaqueta"), JAQ)):
    c = c.resize((1536, 1536), Image.LANCZOS); n.resize((1024, 1024), Image.LANCZOS).save(SAIDA / f"{forma}-normal.webp", quality=86, method=6)
    for k, (alvo, g) in L.items(): tinge(c, alvo, g).save(SAIDA / f"{forma}-{k}.webp", quality=80, method=6)
