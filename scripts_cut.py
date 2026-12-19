# Cuts single illustrations out of the generated sheets and makes the paper background transparent.
import numpy as np, sys, os
from PIL import Image
SRC = "assets/mostre"; OUT = "web/public/ilustratii"
os.makedirs(OUT, exist_ok=True)
# (sheet, col, row, name, inner) ; cells are a 3x2 grid on a 1024x768 sheet
items = [
 (1,0,0,"radiator"),(1,1,0,"bec"),(1,2,0,"cos"),(1,0,1,"masina"),(1,1,1,"bloc"),(1,2,1,"ghiozdan"),
 (2,0,0,"robinet"),(2,1,0,"livrare"),(2,2,0,"router"),(2,0,1,"autobuz"),(2,1,1,"ursulet"),(2,2,1,"medicamente"),
 (3,1,0,"haine"),(3,2,0,"foarfeca"),(3,1,1,"curatenie"),
 (4,0,0,"cadou"),(4,1,0,"borcan"),(4,0,1,"plic"),(4,2,1,"caiet"),
 (6,0,0,"aragaz"),(6,2,0,"cheie"),
 (5,0,0,"casti"),(5,2,0,"chitara"),(5,0,1,"portofel"),(5,2,1,"adidasi"),
 (7,0,0,"card"),
]
INNER = {1:0.86, 2:0.68, 3:0.86, 4:0.9, 5:0.9, 6:0.9, 7:0.92}
ROWS = {6: 1, 7: 1}  # sheet 6 is one row of three
COLS = {7: 1}  # sheet 7 is a single illustration
for s,c,r,name in items:
    im = np.asarray(Image.open(f"{SRC}/plansa-{s}.png").convert("RGB")).astype(np.int16)
    H,W,_ = im.shape; cw, ch = W/COLS.get(s, 3), H/ROWS.get(s, 2)
    k = INNER[s]; x0=int(c*cw+cw*(1-k)/2); x1=int((c+1)*cw-cw*(1-k)/2); y0=int(r*ch+ch*(1-k)/2); y1=int((r+1)*ch-ch*(1-k)/2)
    if s == 2:  # each item sits on its own paper card: crop inside the card, clear of its edges and shadow
        full = im[int(r*ch):int((r+1)*ch), int(c*cw):int((c+1)*cw)]
        card = (np.abs(full - np.array([241,237,226])).sum(-1) < 24)
        cy, cx = np.where(card); iy = int((cy.max()-cy.min())*0.07); ix = int((cx.max()-cx.min())*0.07)
        y0, y1 = int(r*ch)+cy.min()+iy, int(r*ch)+cy.max()-iy
        x0, x1 = int(c*cw)+cx.min()+ix, int(c*cw)+cx.max()-ix
    cell = im[y0:y1, x0:x1]
    # sheet 2 draws each item on its own paper card: the card colour is the cell median there
    bg = np.median(cell.reshape(-1,3), axis=0) if s == 2 else np.median(np.concatenate([cell[:6].reshape(-1,3), cell[-6:].reshape(-1,3)]), axis=0)
    dist = np.sqrt(((cell - bg)**2).sum(-1))
    ink = dist > 38
    ys, xs = np.where(ink)
    if len(ys) == 0: print("empty", name); continue
    # drop isolated specks: keep rows/cols with some ink density
    pad = 10
    yy0,yy1 = max(ys.min()-pad,0), min(ys.max()+pad, cell.shape[0])
    xx0,xx1 = max(xs.min()-pad,0), min(xs.max()+pad, cell.shape[1])
    crop = cell[yy0:yy1, xx0:xx1]; d = dist[yy0:yy1, xx0:xx1]
    alpha = np.clip((d - 14) / 40, 0, 1)            # soft edge: paper -> 0, ink -> 1
    # only paper reachable from the border is background; light areas inside the drawing stay opaque
    from PIL import ImageDraw
    m = Image.fromarray(((d < 30) * 255).astype(np.uint8)); m = m.copy()
    W2, H2 = m.size
    for (px,py) in [(0,0),(W2-1,0),(0,H2-1),(W2-1,H2-1)] + [(x,0) for x in range(0,W2,8)] + [(x,H2-1) for x in range(0,W2,8)] + [(0,y) for y in range(0,H2,8)] + [(W2-1,y) for y in range(0,H2,8)]:
        if m.getpixel((px,py)) == 255: ImageDraw.floodfill(m, (px,py), 128)
    outside = np.asarray(m) == 128
    alpha = np.where(outside | (d >= 30), alpha, 1.0)
    rgba = np.dstack([crop.clip(0,255).astype(np.uint8), (alpha*255).astype(np.uint8)])
    img = Image.fromarray(rgba, "RGBA")
    side = max(img.size); sq = Image.new("RGBA", (side, side), (0,0,0,0)); sq.paste(img, ((side-img.width)//2, (side-img.height)//2))
    sq.resize((256,256), Image.LANCZOS).save(f"{OUT}/{name}.png", optimize=True)
    print(name, img.size)
