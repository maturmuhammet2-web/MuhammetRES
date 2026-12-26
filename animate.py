"""animate.py — Rich night-stadium 20-second penalty animation (1080x1920, 60fps, H.264).
Style inspired by yumurta-stili: deep cool night atmosphere, warm glowing floodlight beams,
tiered stadium stands packed with animated crowd silhouettes, striped emerald pitch,
bold dark ink outlines, glowing fireball, confetti/sparks, and expressive articulated characters.

Usage:
  python3 animate.py --stills=1.2,4.2,6.2,9.5,12.4,15.2,17.6,19.1   # contact sheet preview
  python3 animate.py                                                 # full 1080x1920 60fps MP4
"""
import math
import os
import random
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
FPS = 60
DUR = 20.0
TOTAL_FRAMES = int(FPS * DUR)

# Rich yumurta-stili inspired palette (cool night vs warm light)
INK = (14, 12, 22)
WHITE = (252, 250, 245)
SHADOW_COL = (12, 26, 20, 120)

SKY_TOP = (16, 22, 48)
SKY_MID = (28, 42, 82)
SKY_BOT = (44, 64, 112)

STAND_DARK = (24, 30, 56)
STAND_MID = (36, 46, 82)
STAND_LIGHT = (54, 66, 110)

PITCH_DARK = (26, 98, 56)
PITCH_LIGHT = (36, 124, 68)
LINE_COL = (232, 240, 242)

NET_COL = (210, 220, 232)
GOAL_POST = (244, 246, 250)

SCARF_YELLOW = (248, 202, 46)
SCARF_RED = (224, 46, 42)
GLOVE_BLUE = (34, 122, 232)
GLOVE_LIGHT = (112, 184, 255)
KEEPER_BAND = (28, 96, 196)

FIRE_ORANGE = (255, 122, 26)
FIRE_YELLOW = (255, 226, 76)
FIRE_RED = (232, 46, 36)

FONT_BOLD_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
_font_cache = {}


def get_font(size):
    s = int(max(12, size))
    if s not in _font_cache:
        _font_cache[s] = ImageFont.truetype(FONT_BOLD_PATH, s)
    return _font_cache[s]


# --- Easing helpers ---
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def lerp(a, b, t):
    return a + (b - a) * t


def ease_in_out(t):
    t = clamp(t)
    return t * t * (3.0 - 2.0 * t)


def ease_out_cubic(t):
    t = clamp(t)
    return 1.0 - (1.0 - t) ** 3


def ease_in_cubic(t):
    t = clamp(t)
    return t * t * t


def ease_out_back(t):
    t = clamp(t)
    c1 = 1.70158
    c3 = c1 + 1.0
    return 1.0 + c3 * (t - 1.0) ** 3 + c1 * (t - 1.0) ** 2


# --- Pre-rendered static background layer (night sky + stars + stands) ---
def build_sky_layer():
    img = Image.new("RGB", (W, H), SKY_TOP)
    d = ImageDraw.Draw(img)
    # Smooth vertical sky gradient (0 -> 1080)
    for y in range(0, 1120):
        u = y / 1120.0
        if u < 0.55:
            k = u / 0.55
            col = (
                int(lerp(SKY_TOP[0], SKY_MID[0], k)),
                int(lerp(SKY_TOP[1], SKY_MID[1], k)),
                int(lerp(SKY_TOP[2], SKY_MID[2], k)),
            )
        else:
            k = (u - 0.55) / 0.45
            col = (
                int(lerp(SKY_MID[0], SKY_BOT[0], k)),
                int(lerp(SKY_MID[1], SKY_BOT[1], k)),
                int(lerp(SKY_MID[2], SKY_BOT[2], k)),
            )
        d.line([(0, y), (W, y)], fill=col)

    rng = random.Random(7)
    # Subtle stars in upper night sky
    for _ in range(95):
        sx = rng.randint(20, W - 20)
        sy = rng.randint(20, 560)
        sr = rng.choice([1, 1, 2, 2, 3])
        b = rng.randint(175, 245)
        d.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=(b, b, 255))

    # Moon glow on upper left
    mx, my = 185, 230
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for rad, alpha in [(220, 18), (150, 28), (95, 42)]:
        od.ellipse([mx - rad, my - rad, mx + rad, my + rad], fill=(185, 210, 255, alpha))
    od.ellipse([mx - 44, my - 44, mx + 44, my + 44], fill=(240, 246, 255, 255))
    img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
    return img


SKY_BASE = build_sky_layer()

# Deterministic crowd layout in the curved stadium tiers
_rng_crowd = random.Random(99)
CROWD_DOTS = []
for tier in range(7):
    ty = 560 + tier * 58
    count = 36 + tier * 3
    for i in range(count):
        cx = int(lerp(-30, W + 30, i / max(1, count - 1))) + _rng_crowd.randint(-12, 12)
        cy = ty + _rng_crowd.randint(-8, 10)
        col = _rng_crowd.choice([
            (46, 56, 94), (58, 70, 118), (74, 88, 138),
            (218, 62, 58), (242, 198, 52), (62, 136, 224),
        ])
        phase = _rng_crowd.uniform(0, math.tau)
        CROWD_DOTS.append((cx, cy, col, phase))

# Deterministic floating atmosphere / dust specks
MOTES = [(_rng_crowd.randint(0, W), _rng_crowd.randint(150, 1500),
          _rng_crowd.uniform(2.0, 5.0), _rng_crowd.uniform(0, math.tau)) for _ in range(38)]

# Deterministic confetti pieces for "GOL!"
CONFETTI = [(_rng_crowd.randint(40, W - 40), _rng_crowd.randint(100, 900),
             _rng_crowd.uniform(-60, 60), _rng_crowd.uniform(120, 260),
             _rng_crowd.choice([SCARF_YELLOW, SCARF_RED, GLOVE_LIGHT, WHITE, FIRE_ORANGE]),
             _rng_crowd.randint(8, 18)) for _ in range(55)]


# --- Camera transform ---
class Cam:
    def __init__(self, cx=W / 2, cy=H / 2, zoom=1.0, sx=0.0, sy=0.0):
        self.cx = cx
        self.cy = cy
        self.zoom = zoom
        self.sx = sx
        self.sy = sy

    def pt(self, x, y):
        return (
            (x - self.cx) * self.zoom + W / 2 + self.sx,
            (y - self.cy) * self.zoom + H / 2 + self.sy,
        )

    def r(self, v):
        return max(1, v * self.zoom)


def thick_line(d, p1, p2, w, color=INK):
    d.line([p1, p2], fill=color, width=max(1, int(round(w))))
    rad = w / 2.0
    for px, py in (p1, p2):
        d.ellipse([px - rad, py - rad, px + rad, py + rad], fill=color)


def draw_circle(d, x, y, rad, fill=None, outline=INK, width=0):
    d.ellipse([x - rad, y - rad, x + rad, y + rad], fill=fill, outline=outline, width=max(0, int(round(width))))


def draw_stadium(img, d, cam, t, ground_y=1380, excitement=0.0):
    """Draw curved tiered stands, animated crowd, floodlight towers & soft volumetric beams."""
    # Curved stadium roof arch
    d.arc([-160, 310, W + 160, 900], start=185, end=355, fill=STAND_DARK, width=78)
    d.arc([-160, 310, W + 160, 900], start=185, end=355, fill=INK, width=8)

    # Stadium tiers
    horizon = cam.pt(W / 2, ground_y - 420)[1]
    tier_top = max(460, int(horizon - 390))
    d.rectangle([0, tier_top, W, int(horizon)], fill=STAND_DARK)
    for tier in range(7):
        y0 = tier_top + tier * 58
        col = STAND_MID if tier % 2 == 0 else STAND_LIGHT
        d.rectangle([0, y0, W, y0 + 26], fill=col)
        d.line([(0, y0), (W, y0)], fill=INK, width=3)

    # Animated crowd silhouettes (bob harder during "GOL!" excitement!)
    amp = 4.0 + excitement * 16.0
    spd = 3.2 + excitement * 9.0
    for cx, cy, col, ph in CROWD_DOTS:
        dy = -abs(math.sin(t * spd + ph)) * amp
        by = cy + dy + (tier_top - 560)
        if tier_top - 10 <= by <= horizon - 6:
            d.ellipse([cx - 8, by - 16, cx + 8, by], fill=col)
            d.rectangle([cx - 10, by, cx + 10, by + 22], fill=col)

    # Stylized ad-boards along touchline (no real logos)
    board_y = int(horizon - 38)
    d.rectangle([0, board_y, W, int(horizon)], fill=(20, 26, 46))
    stripe_w = 135
    for i in range(0, W // stripe_w + 1):
        bx = i * stripe_w
        bcol = (224, 52, 46) if i % 3 == 0 else (246, 198, 48) if i % 3 == 1 else (36, 118, 218)
        d.rectangle([bx + 8, board_y + 8, bx + stripe_w - 8, int(horizon) - 6], fill=bcol)
        d.rectangle([bx + 8, board_y + 8, bx + stripe_w - 8, int(horizon) - 6], outline=INK, width=3)

    # Floodlight towers (left & right)
    for tx in (95, W - 95):
        thick_line(d, (tx, 250), (tx, tier_top + 30), 14, (36, 44, 72))
        d.rounded_rectangle([tx - 58, 175, tx + 58, 255], radius=12, fill=(32, 38, 60), outline=INK, width=5)
        for lx in range(-36, 40, 24):
            for ly in (198, 228):
                draw_circle(d, tx + lx, ly, 9, fill=(255, 244, 190), outline=INK, width=2)

    # Soft volumetric warm floodlight beams + glow halos (alpha composited)
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    for tx, target_x in ((95, W * 0.62), (W - 95, W * 0.38)):
        # Warm beam cone
        od.polygon([(tx - 40, 215), (tx + 40, 215), (target_x + 310, H * 0.85), (target_x - 310, H * 0.85)],
                   fill=(255, 228, 150, 26))
        # Broad soft lamp halo
        for rad, alpha in [(220, 22), (140, 38), (78, 64)]:
            od.ellipse([tx - rad, 215 - rad, tx + rad, 215 + rad], fill=(255, 232, 155, alpha))

    # Striped emerald-green football pitch with perspective
    p_top = int(horizon)
    if p_top < H:
        od.rectangle([0, p_top, W, H], fill=(PITCH_DARK[0], PITCH_DARK[1], PITCH_DARK[2], 255))
        num_stripes = 10
        for s in range(num_stripes):
            u0 = s / num_stripes
            u1 = (s + 1) / num_stripes
            y0 = p_top + (H - p_top) * (u0 ** 1.25)
            y1 = p_top + (H - p_top) * (u1 ** 1.25)
            col = PITCH_LIGHT if s % 2 == 0 else PITCH_DARK
            od.rectangle([0, y0, W, y1], fill=(col[0], col[1], col[2], 255))

        # Soft floating dust specks in the stadium light
        for mx, my, mr, mph in MOTES:
            fy = (my + math.sin(t * 0.9 + mph) * 28) % H
            fx = (mx + t * 14 * (0.5 if mph > 3.1 else -0.5)) % W
            od.ellipse([fx - mr, fy - mr, fx + mr, fy + mr], fill=(255, 240, 190, 95))

    img.paste(Image.alpha_composite(img.convert("RGBA"), ov).convert("RGB"))


def draw_pitch_lines(d, cam, ground_y=1380, spot_x=540):
    # Penalty box perspective lines
    p1 = cam.pt(-240, ground_y - 125)
    p2 = cam.pt(1320, ground_y - 125)
    d.line([p1, p2], fill=LINE_COL, width=max(2, int(cam.r(7))))

    g1 = cam.pt(-340, ground_y)
    g2 = cam.pt(1540, ground_y)
    d.line([g1, g2], fill=LINE_COL, width=max(2, int(cam.r(9))))

    # Penalty arc hint
    ap1 = cam.pt(spot_x - 210, ground_y + 120)
    ap2 = cam.pt(spot_x + 210, ground_y + 120)
    d.line([ap1, ap2], fill=(215, 232, 224), width=max(1, int(cam.r(5))))

    # Penalty spot
    sp = cam.pt(spot_x, ground_y)
    rx, ry = cam.r(26), cam.r(10)
    d.ellipse([sp[0] - rx, sp[1] - ry, sp[0] + rx, sp[1] + ry], fill=WHITE, outline=INK, width=max(1, int(cam.r(3))))


def draw_shadow(d, cam, x, y, rx, ry=16):
    px, py = cam.pt(x, y)
    srx, sry = cam.r(rx), cam.r(ry)
    d.ellipse([px - srx, py - sry, px + srx, py + sry], fill=(16, 62, 36))


def draw_goal(d, cam, gx=540, gy=1180, gw=680, gh=400, net_bulge=0.0):
    x0 = gx - gw / 2
    x1 = gx + gw / 2
    y0 = gy - gh
    y1 = gy
    depth = 155

    # Slight dark interior backing behind net for depth
    d.polygon([cam.pt(x0, y0), cam.pt(x1, y0), cam.pt(x1, y1), cam.pt(x0, y1)], fill=(18, 44, 42))

    # Back net lines with dynamic bulge
    cols, rows = 11, 6
    for i in range(cols + 1):
        u = i / cols
        fx = lerp(x0, x1, u)
        bulge_amt = math.sin(u * math.pi) * net_bulge
        bx, by = cam.pt(fx, y0 - depth * 0.14 - bulge_amt * 0.2)
        tx, ty = cam.pt(fx, y1 - depth * 0.04 + bulge_amt * 0.15)
        mx, my = cam.pt(fx + math.sin((u - 0.5) * math.pi) * bulge_amt * 0.25,
                        lerp(y0, y1, 0.5) - bulge_amt * 0.45)
        d.line([(bx, by), (mx, my), (tx, ty)], fill=NET_COL, width=max(1, int(cam.r(3.5))))

    for j in range(rows + 1):
        v = j / rows
        fy = lerp(y0, y1, v)
        bulge_y = math.sin(v * math.pi) * net_bulge
        pts = [cam.pt(lerp(x0, x1, s / 8.0), fy - math.sin((s / 8.0) * math.pi) * bulge_y * 0.55) for s in range(9)]
        d.line(pts, fill=NET_COL, width=max(1, int(cam.r(3.5))))

    # Goal frame: bold ink outline + crisp white posts
    pw = cam.r(28)
    for a, b in ((cam.pt(x0, y1), cam.pt(x0, y0)), (cam.pt(x1, y1), cam.pt(x1, y0)), (cam.pt(x0, y0), cam.pt(x1, y0))):
        thick_line(d, a, b, pw, INK)
        thick_line(d, a, b, pw * 0.62, GOAL_POST)


def draw_ball(d, cam, x, y, rad=34, rot=0.0, fire_strength=0.0, vx=1.0, vy=0.0):
    px, py = cam.pt(x, y)
    r = cam.r(rad)

    if fire_strength > 0.01:
        mag = math.hypot(vx, vy) + 1e-6
        dx, dy = -vx / mag, -vy / mag
        for i in range(15, 0, -1):
            frac = i / 15.0
            tx = px + dx * r * frac * 6.8 * fire_strength
            ty = py + dy * r * frac * 6.8 * fire_strength + math.sin(rot * 3 + i) * r * 0.24 * frac
            tr = r * (1.34 - frac * 0.85) * (0.85 + 0.3 * fire_strength)
            col = FIRE_RED if i > 10 else FIRE_ORANGE if i > 4 else FIRE_YELLOW
            draw_circle(d, tx, ty, tr, fill=col, outline=INK if i == 15 else None, width=cam.r(5) if i == 15 else 0)
        draw_circle(d, px, py, r * (1.48 + 0.16 * math.sin(rot * 9)), fill=FIRE_ORANGE, outline=INK, width=cam.r(7))
        draw_circle(d, px, py, r * 1.22, fill=FIRE_YELLOW)

    draw_circle(d, px, py, r, fill=WHITE, outline=INK, width=cam.r(9))
    for k in range(3):
        ang = rot + k * (2 * math.pi / 3)
        draw_circle(d, px + math.cos(ang) * r * 0.45, py + math.sin(ang) * r * 0.45, r * 0.24, fill=INK)


def joint_pt(ox, oy, length, angle_deg):
    rad = math.radians(angle_deg)
    return ox + math.sin(rad) * length, oy + math.cos(rad) * length


def draw_scarf(d, cam, neck_x, neck_y, t, dir_x=-1.0, wave=1.0, scale=1.0):
    lw = cam.r(26 * scale)
    c0 = cam.pt(neck_x - 32 * scale, neck_y + 4 * scale)
    c1 = cam.pt(neck_x + 32 * scale, neck_y + 10 * scale)
    thick_line(d, c0, c1, lw + cam.r(8 * scale), INK)
    thick_line(d, c0, c1, lw, SCARF_RED)
    thick_line(d, cam.pt(neck_x - 10 * scale, neck_y + 6 * scale),
               cam.pt(neck_x + 12 * scale, neck_y + 8 * scale), lw, SCARF_YELLOW)

    segs = 6
    px, py = neck_x + dir_x * 16 * scale, neck_y + 10 * scale
    pts = [(px, py)]
    for i in range(1, segs + 1):
        px += dir_x * (22 * scale)
        py += math.sin(t * 9.5 + i * 0.85) * (12 * wave * scale) + 6 * scale
        pts.append((px, py))

    for i in range(segs):
        col = SCARF_YELLOW if i % 2 == 0 else SCARF_RED
        a, b = cam.pt(*pts[i]), cam.pt(*pts[i + 1])
        thick_line(d, a, b, cam.r((30 - i * 1.8) * scale), INK)
        thick_line(d, a, b, cam.r((21 - i * 1.6) * scale), col)


def draw_hero(d, cam, hip_x, hip_y, scale=1.0, t=0.0,
              torso_ang=0.0, head_tilt=0.0,
              l_hip=-16, l_knee=6, r_hip=16, r_knee=6,
              l_sh=-28, l_el=-18, r_sh=28, r_el=18,
              expr="normal", scarf_dir=-1.0, scarf_wave=1.0):
    lw = cam.r(21 * scale)
    torso_len, thigh_len, shin_len = 135 * scale, 92 * scale, 92 * scale
    uarm_len, farm_len, head_r = 74 * scale, 68 * scale, 56 * scale

    neck_x, neck_y = joint_pt(hip_x, hip_y, torso_len, 180 + torso_ang)
    head_x, head_y = joint_pt(neck_x, neck_y, head_r + 12 * scale, 180 + torso_ang + head_tilt)
    lk_x, lk_y = joint_pt(hip_x, hip_y, thigh_len, l_hip)
    lf_x, lf_y = joint_pt(lk_x, lk_y, shin_len, l_hip + l_knee)
    rk_x, rk_y = joint_pt(hip_x, hip_y, thigh_len, r_hip)
    rf_x, rf_y = joint_pt(rk_x, rk_y, shin_len, r_hip + r_knee)

    sh_x, sh_y = lerp(hip_x, neck_x, 0.86), lerp(hip_y, neck_y, 0.86)
    le_x, le_y = joint_pt(sh_x, sh_y, uarm_len, l_sh)
    lh_x, lh_y = joint_pt(le_x, le_y, farm_len, l_sh + l_el)
    re_x, re_y = joint_pt(sh_x, sh_y, uarm_len, r_sh)
    rh_x, rh_y = joint_pt(re_x, re_y, farm_len, r_sh + r_el)

    draw_scarf(d, cam, sh_x, sh_y, t, dir_x=scarf_dir, wave=scarf_wave, scale=scale)

    # Outer crisp white rim stroke behind dark limbs so hero pops cleanly off green pitch!
    for p1, p2, w in [
        (cam.pt(hip_x, hip_y), cam.pt(lk_x, lk_y), lw),
        (cam.pt(lk_x, lk_y), cam.pt(lf_x, lf_y), lw),
        (cam.pt(hip_x, hip_y), cam.pt(rk_x, rk_y), lw),
        (cam.pt(rk_x, rk_y), cam.pt(rf_x, rf_y), lw),
        (cam.pt(hip_x, hip_y), cam.pt(neck_x, neck_y), lw * 1.15),
        (cam.pt(sh_x, sh_y), cam.pt(le_x, le_y), lw * 0.9),
        (cam.pt(le_x, le_y), cam.pt(lh_x, lh_y), lw * 0.85),
        (cam.pt(sh_x, sh_y), cam.pt(re_x, re_y), lw * 0.9),
        (cam.pt(re_x, re_y), cam.pt(rh_x, rh_y), lw * 0.85),
    ]:
        thick_line(d, p1, p2, w + cam.r(7 * scale), WHITE)
    for p1, p2, w in [
        (cam.pt(hip_x, hip_y), cam.pt(lk_x, lk_y), lw),
        (cam.pt(lk_x, lk_y), cam.pt(lf_x, lf_y), lw),
        (cam.pt(hip_x, hip_y), cam.pt(rk_x, rk_y), lw),
        (cam.pt(rk_x, rk_y), cam.pt(rf_x, rf_y), lw),
        (cam.pt(hip_x, hip_y), cam.pt(neck_x, neck_y), lw * 1.15),
        (cam.pt(sh_x, sh_y), cam.pt(le_x, le_y), lw * 0.9),
        (cam.pt(le_x, le_y), cam.pt(lh_x, lh_y), lw * 0.85),
        (cam.pt(sh_x, sh_y), cam.pt(re_x, re_y), lw * 0.9),
        (cam.pt(re_x, re_y), cam.pt(rh_x, rh_y), lw * 0.85),
    ]:
        thick_line(d, p1, p2, w, INK)

    hx, hy = cam.pt(head_x, head_y)
    hr = cam.r(head_r)
    draw_circle(d, hx, hy, hr, fill=WHITE, outline=INK, width=cam.r(15 * scale))

    ex_off, ey_off, look_x = hr * 0.28, -hr * 0.06, hr * 0.14
    if expr == "narrow":
        for side in (-1, 1):
            ex, ey = hx + look_x + side * ex_off, hy + ey_off
            d.rectangle([ex - hr * 0.16, ey - hr * 0.05, ex + hr * 0.16, ey + hr * 0.07], fill=INK)
            thick_line(d, (ex - side * hr * 0.16, ey - hr * 0.12),
                       (ex + side * hr * 0.20, ey - hr * 0.26), cam.r(9 * scale))
        thick_line(d, (hx + look_x - hr * 0.22, hy + hr * 0.34),
                   (hx + look_x + hr * 0.22, hy + hr * 0.30), cam.r(7 * scale))
    elif expr == "grin":
        for side in (-1, 1):
            draw_circle(d, hx + look_x + side * ex_off, hy + ey_off, hr * 0.12, fill=INK)
        d.arc([hx + look_x - hr * 0.30, hy + hr * 0.08, hx + look_x + hr * 0.30, hy + hr * 0.50],
              start=10, end=170, fill=INK, width=max(2, int(cam.r(8 * scale))))
    elif expr == "dizzy":
        for side in (-1, 1):
            cx, cy, s = hx + side * ex_off, hy + ey_off, hr * 0.16
            thick_line(d, (cx - s, cy - s), (cx + s, cy + s), cam.r(7 * scale))
            thick_line(d, (cx - s, cy + s), (cx + s, cy - s), cam.r(7 * scale))
        draw_circle(d, hx, hy + hr * 0.36, hr * 0.12, fill=WHITE, outline=INK, width=cam.r(6 * scale))
        for k in range(3):
            ang = t * 5.0 + k * (2 * math.pi / 3)
            draw_circle(d, hx + math.cos(ang) * hr * 1.15, hy - hr * 1.15 + math.sin(ang) * hr * 0.32,
                        hr * 0.15, fill=SCARF_YELLOW, outline=INK, width=cam.r(4 * scale))
    else:
        for side in (-1, 1):
            draw_circle(d, hx + look_x + side * ex_off, hy + ey_off, hr * 0.11, fill=INK)
        d.arc([hx + look_x - hr * 0.20, hy + hr * 0.16, hx + look_x + hr * 0.20, hy + hr * 0.38],
              start=20, end=160, fill=INK, width=max(2, int(cam.r(6 * scale))))


def draw_keeper(d, cam, hip_x, hip_y, scale=1.0, t=0.0,
                torso_ang=0.0, head_tilt=0.0,
                l_hip=-20, l_knee=8, r_hip=20, r_knee=8,
                l_sh=-55, l_el=-25, r_sh=55, r_el=25,
                expr="smug"):
    lw = cam.r(21 * scale)
    torso_len, thigh_len, shin_len = 140 * scale, 92 * scale, 92 * scale
    uarm_len, farm_len, head_r = 76 * scale, 68 * scale, 56 * scale

    neck_x, neck_y = joint_pt(hip_x, hip_y, torso_len, 180 + torso_ang)
    head_x, head_y = joint_pt(neck_x, neck_y, head_r + 12 * scale, 180 + torso_ang + head_tilt)
    lk_x, lk_y = joint_pt(hip_x, hip_y, thigh_len, l_hip)
    lf_x, lf_y = joint_pt(lk_x, lk_y, shin_len, l_hip + l_knee)
    rk_x, rk_y = joint_pt(hip_x, hip_y, thigh_len, r_hip)
    rf_x, rf_y = joint_pt(rk_x, rk_y, shin_len, r_hip + r_knee)

    sh_x, sh_y = lerp(hip_x, neck_x, 0.86), lerp(hip_y, neck_y, 0.86)
    le_x, le_y = joint_pt(sh_x, sh_y, uarm_len, l_sh)
    lh_x, lh_y = joint_pt(le_x, le_y, farm_len, l_sh + l_el)
    re_x, re_y = joint_pt(sh_x, sh_y, uarm_len, r_sh)
    rh_x, rh_y = joint_pt(re_x, re_y, farm_len, r_sh + r_el)

    segs = [
        (cam.pt(hip_x, hip_y), cam.pt(lk_x, lk_y), lw),
        (cam.pt(lk_x, lk_y), cam.pt(lf_x, lf_y), lw),
        (cam.pt(hip_x, hip_y), cam.pt(rk_x, rk_y), lw),
        (cam.pt(rk_x, rk_y), cam.pt(rf_x, rf_y), lw),
        (cam.pt(hip_x, hip_y), cam.pt(neck_x, neck_y), lw * 1.2),
        (cam.pt(sh_x, sh_y), cam.pt(le_x, le_y), lw * 0.95),
        (cam.pt(le_x, le_y), cam.pt(lh_x, lh_y), lw * 0.9),
        (cam.pt(sh_x, sh_y), cam.pt(re_x, re_y), lw * 0.95),
        (cam.pt(re_x, re_y), cam.pt(rh_x, rh_y), lw * 0.9),
    ]
    for p1, p2, w in segs:
        thick_line(d, p1, p2, w + cam.r(7 * scale), WHITE)
    for p1, p2, w in segs:
        thick_line(d, p1, p2, w, INK)

    gr = cam.r(35 * scale)
    for gx, gy in ((lh_x, lh_y), (rh_x, rh_y)):
        px, py = cam.pt(gx, gy)
        draw_circle(d, px, py, gr, fill=GLOVE_BLUE, outline=INK, width=cam.r(10 * scale))
        draw_circle(d, px - gr * 0.22, py - gr * 0.22, gr * 0.34, fill=GLOVE_LIGHT)

    hx, hy = cam.pt(head_x, head_y)
    hr = cam.r(head_r)
    draw_circle(d, hx, hy, hr, fill=WHITE, outline=INK, width=cam.r(15 * scale))
    d.arc([hx - hr * 0.98, hy - hr * 0.98, hx + hr * 0.98, hy + hr * 0.98],
          start=200, end=340, fill=KEEPER_BAND, width=max(3, int(cam.r(18 * scale))))

    ex_off, ey_off = hr * 0.28, -hr * 0.02
    if expr == "shock":
        for side in (-1, 1):
            draw_circle(d, hx + side * ex_off, hy + ey_off, hr * 0.22, fill=WHITE, outline=INK, width=cam.r(6 * scale))
            draw_circle(d, hx + side * ex_off, hy + ey_off, hr * 0.08, fill=INK)
        draw_circle(d, hx, hy + hr * 0.38, hr * 0.20, fill=INK)
    else:
        for side in (-1, 1):
            draw_circle(d, hx + side * ex_off, hy + ey_off, hr * 0.11, fill=INK)
        d.arc([hx - hr * 0.30, hy + hr * 0.10, hx + hr * 0.30, hy + hr * 0.46],
              start=10, end=170, fill=INK, width=max(2, int(cam.r(8 * scale))))


def draw_speed_lines(d, cx, cy, count=18, r_in=260, r_out=780, color=WHITE, width=6, seed=0.0):
    for i in range(count):
        ang = seed + i * (2 * math.pi / count)
        ri, ro = r_in + (i % 3) * 45, r_out + (i % 2) * 140
        d.line([(cx + math.cos(ang) * ri, cy + math.sin(ang) * ri),
                (cx + math.cos(ang) * ro, cy + math.sin(ang) * ro)],
               fill=color, width=max(1, int(width)))


def draw_text_badge(d, text, x, y, size=110, fill=WHITE, stroke_color=INK, stroke_w=10,
                    badge_bg=None, badge_outline=INK, pad_x=42, pad_y=18):
    font = get_font(size)
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    if badge_bg is not None:
        r = [x - tw / 2 - pad_x, y - th / 2 - pad_y, x + tw / 2 + pad_x, y + th / 2 + pad_y]
        d.rounded_rectangle(r, radius=28, fill=badge_bg, outline=badge_outline, width=10)
    d.text((x - tw / 2, y - th / 2 - bbox[1] * 0.25), text, font=font, fill=fill,
           stroke_width=int(stroke_w), stroke_fill=stroke_color)


def render_frame(t):
    img = SKY_BASE.copy()
    d = ImageDraw.Draw(img)
    ground_y = 1380

    if t < 3.0:
        u = t / 3.0
        cam = Cam(cx=540, cy=1190, zoom=lerp(1.0, 1.24, ease_in_out(u)))
        draw_stadium(img, d, cam, t, ground_y=ground_y, excitement=0.15)
        draw_pitch_lines(d, cam, ground_y=ground_y, spot_x=540)
        draw_goal(d, cam, gx=540, gy=980, gw=540, gh=310)
        draw_shadow(d, cam, 540, 995, 48, 12)
        draw_keeper(d, cam, 540, 860, scale=0.64, t=t, l_sh=-48, l_el=-20, r_sh=48, r_el=20, expr="smug")

        bend = ease_in_out(t / 1.1) if t < 1.5 else 1.0 - ease_in_out((t - 1.5) / 1.0)
        ball_y = lerp(ground_y - 160, ground_y - 34, ease_in_out(clamp(t / 1.35))) if t < 1.5 else ground_y - 34
        draw_shadow(d, cam, 385 + bend * 40, ground_y, 76, 18)
        draw_shadow(d, cam, 540, ground_y, 44, 13)
        draw_ball(d, cam, 540, ball_y, rad=34, rot=t * 0.4)
        draw_hero(d, cam, 385 + bend * 40, ground_y - 172 + bend * 28, scale=1.0, t=t,
                  torso_ang=bend * 58, head_tilt=bend * 12,
                  l_hip=-24 + bend * 10, l_knee=10 + bend * 22,
                  r_hip=18 - bend * 12, r_knee=8 + bend * 28,
                  l_sh=-20, l_el=-10, r_sh=45 + bend * 15, r_el=12 - bend * 10,
                  expr="normal", scarf_dir=-1.0, scarf_wave=0.8)
        pulse = 1.0 + 0.04 * math.sin(t * 7.0)
        draw_text_badge(d, "90+5", W / 2, 260, size=116 * pulse,
                        fill=SCARF_RED, stroke_color=WHITE, stroke_w=0,
                        badge_bg=SCARF_YELLOW, badge_outline=INK, pad_x=54, pad_y=24)

    elif t < 7.0:
        if t < 5.2:
            u = (t - 3.0) / 2.2
            cam = Cam(cx=540, cy=1050, zoom=lerp(1.12, 1.30, ease_in_out(u)))
            draw_stadium(img, d, cam, t, ground_y=ground_y, excitement=0.35)
            draw_pitch_lines(d, cam, ground_y=ground_y, spot_x=540)
            draw_goal(d, cam, gx=540, gy=1180, gw=720, gh=420)
            beat = (t - 3.0) * 6.8
            sway, bounce = math.sin(beat) * 32, abs(math.cos(beat)) * 22
            draw_shadow(d, cam, 540 + sway, 1205, 88, 19)
            draw_keeper(d, cam, 540 + sway, 1010 - bounce, scale=1.08, t=t,
                        torso_ang=math.sin(beat) * 14, head_tilt=-math.sin(beat) * 12,
                        l_hip=-24 + math.sin(beat) * 26, l_knee=14,
                        r_hip=24 + math.sin(beat) * 26, r_knee=14,
                        l_sh=-115 + math.sin(beat * 2) * 38, l_el=-30,
                        r_sh=115 - math.sin(beat * 2) * 38, r_el=30, expr="smug")
        else:
            u = (t - 5.2) / 1.8
            cam = Cam(cx=540, cy=1060, zoom=lerp(1.32, 1.62, ease_in_out(u)))
            draw_stadium(img, d, cam, t, ground_y=ground_y, excitement=0.05)
            draw_pitch_lines(d, cam, ground_y=ground_y, spot_x=780)
            draw_speed_lines(d, W / 2, H / 2 - 80, count=14, r_in=340, r_out=760,
                             color=(255, 224, 128), width=5, seed=t * 0.4)
            draw_shadow(d, cam, 540, ground_y, 92, 22)
            draw_hero(d, cam, 540, ground_y - 172, scale=1.18, t=t,
                      torso_ang=6, head_tilt=4, l_hip=-16, l_knee=4, r_hip=18, r_knee=4,
                      l_sh=-22, l_el=-18, r_sh=22, r_el=18,
                      expr="narrow", scarf_dir=-1.0, scarf_wave=1.6)

    elif t < 11.0:
        u = (t - 7.0) / 4.0
        hb_pulse = max(0.0, math.sin(t * (7.0 + u * 8.0))) ** 6 * (0.04 + 0.05 * u)
        cam = Cam(cx=lerp(420, 560, ease_in_cubic(u)), cy=1170, zoom=1.02 + u * 0.14 + hb_pulse)
        draw_stadium(img, d, cam, t, ground_y=ground_y, excitement=0.25 + u * 0.35)
        draw_pitch_lines(d, cam, ground_y=ground_y, spot_x=860)
        draw_ball(d, cam, 860, ground_y - 34, rad=34, rot=0.0)
        if t < 8.15:
            hx = lerp(420, 140, ease_in_out((t - 7.0) / 1.15))
            stride, torso = math.sin(t * 9.0) * 24, -8
        else:
            r = (t - 8.15) / 2.85
            hx = lerp(140, 700, ease_in_cubic(r))
            stride, torso = math.sin(r * r * 30.0) * 44, 24 + r * 14
            if r > 0.2:
                draw_speed_lines(d, W * 0.55, H * 0.62, count=16, r_in=320, r_out=860,
                                 color=(255, 244, 210), width=5 + r * 5, seed=t * 1.4)
        draw_shadow(d, cam, hx, ground_y, 76, 17)
        draw_shadow(d, cam, 860, ground_y, 42, 12)
        draw_hero(d, cam, hx, ground_y - 170 - abs(stride) * 0.25, scale=1.0, t=t,
                  torso_ang=torso, head_tilt=4,
                  l_hip=-stride, l_knee=max(0, stride * 0.6),
                  r_hip=stride, r_knee=max(0, -stride * 0.6),
                  l_sh=stride * 0.9, l_el=-35, r_sh=-stride * 0.9, r_el=35,
                  expr="narrow", scarf_dir=-1.0, scarf_wave=1.2 + u * 1.8)

    elif t < 14.0:
        impact_t = 12.25
        sx = sy = 0.0
        if t >= impact_t:
            dt_i = t - impact_t
            shake = math.exp(-dt_i * 5.2) * 48.0
            sx, sy = math.sin(dt_i * 95.0) * shake, math.cos(dt_i * 112.0) * shake
        cam = Cam(cx=640, cy=1200, zoom=lerp(1.18, 1.38, ease_in_out(clamp((t - 11.0) / 1.25))), sx=sx, sy=sy)
        draw_stadium(img, d, cam, t, ground_y=ground_y, excitement=0.45)
        draw_pitch_lines(d, cam, ground_y=ground_y, spot_x=680)
        if t < impact_t:
            w = ease_in_out((t - 11.0) / 1.25)
            r_hip, r_knee, torso = lerp(-20, -68, w), lerp(10, 52, w), lerp(18, -14, w)
            bx, by, brot, fire = 680, ground_y - 34, 0.0, 0.0
        else:
            s = ease_out_cubic((t - impact_t) / 1.75)
            r_hip = lerp(-68, 72, ease_out_back(clamp((t - impact_t) / 0.55)))
            r_knee = lerp(52, 8, clamp((t - impact_t) / 0.45))
            torso = lerp(-14, 34, clamp((t - impact_t) / 0.45))
            bx, by, brot, fire = lerp(680, 1280, s), lerp(ground_y - 34, ground_y - 260, s), s * 16.0, clamp((t - impact_t) / 0.35)
        draw_shadow(d, cam, 520, ground_y, 84, 18)
        draw_hero(d, cam, 520, ground_y - 168, scale=1.05, t=t,
                  torso_ang=torso, head_tilt=10, l_hip=-24, l_knee=16, r_hip=r_hip, r_knee=r_knee,
                  l_sh=-55, l_el=-25, r_sh=62, r_el=20, expr="narrow", scarf_dir=-1.0, scarf_wave=2.0)
        draw_ball(d, cam, bx, by, rad=36, rot=brot, fire_strength=fire, vx=1.0, vy=-0.35)
        if impact_t <= t < impact_t + 0.55:
            p = (t - impact_t) / 0.55
            px, py = cam.pt(680, ground_y - 34)
            rr = cam.r(lerp(20, 320, ease_out_cubic(p)))
            draw_circle(d, px, py, rr, fill=None, outline=FIRE_YELLOW if p < 0.35 else WHITE, width=max(2, int((1.0 - p) * 24)))
            draw_speed_lines(d, px, py, count=20, r_in=rr * 0.6, r_out=rr * 1.6,
                             color=FIRE_ORANGE, width=max(2, int((1.0 - p) * 10)), seed=0.3)

    elif t < 17.0:
        hit_t = 14.35
        sx = sy = 0.0
        if t >= hit_t:
            dt_h = t - hit_t
            shake = math.exp(-dt_h * 4.5) * 42.0
            sx, sy = math.sin(dt_h * 88.0) * shake, math.cos(dt_h * 104.0) * shake
        cam = Cam(cx=540, cy=1050, zoom=1.06 + clamp((t - 14.0) / 3.0) * 0.08, sx=sx, sy=sy)
        draw_stadium(img, d, cam, t, ground_y=ground_y, excitement=1.0 if t >= hit_t else 0.5)
        draw_pitch_lines(d, cam, ground_y=ground_y, spot_x=540)
        bulge = 0.0
        if t < hit_t:
            p = (t - 14.0) / 0.35
            bx, by, kx, ky, k_ang = lerp(120, 540, ease_in_cubic(p)), lerp(1220, 990, p), 540, 1010, 0.0
        else:
            p = ease_out_cubic(clamp((t - hit_t) / 0.75))
            bulge = math.sin(clamp((t - hit_t) / 0.9) * math.pi * 0.85) * 140.0
            bx, by = lerp(540, 560, p), lerp(990, 960, p)
            kx, ky, k_ang = lerp(540, 585, p), lerp(1010, 945, p), lerp(0, 78, p)
        draw_goal(d, cam, gx=540, gy=1180, gw=740, gh=430, net_bulge=bulge)
        draw_keeper(d, cam, kx, ky, scale=1.02, t=t, torso_ang=k_ang, head_tilt=k_ang * 0.3,
                    l_hip=-38, l_knee=22, r_hip=42, r_knee=26, l_sh=-95, l_el=-20, r_sh=95, r_el=20, expr="shock")
        draw_ball(d, cam, bx, by, rad=42, rot=t * 20.0, fire_strength=1.15, vx=1.0, vy=-0.2)
        if t >= hit_t:
            dt_c = t - hit_t
            draw_speed_lines(d, W / 2, H * 0.50, count=20, r_in=310, r_out=790, color=FIRE_YELLOW, width=9, seed=t * 0.6)
            for cx0, cy0, vx, vy, ccol, csz in CONFETTI:
                cx = (cx0 + vx * dt_c) % W
                cy = (cy0 + vy * dt_c) % H
                d.rectangle([cx, cy, cx + csz, cy + csz * 0.6], fill=ccol, outline=INK, width=2)
            pop = ease_out_back(clamp(dt_c / 0.32))
            draw_text_badge(d, "GOL!", W / 2, 310, size=190 * pop,
                            fill=SCARF_RED, stroke_color=INK, stroke_w=12,
                            badge_bg=SCARF_YELLOW, badge_outline=INK, pad_x=70, pad_y=28)

    else:
        trip_t = 18.18
        cam = Cam(cx=540, cy=1200, zoom=1.08 + (t - 17.0) * 0.04)
        draw_stadium(img, d, cam, t, ground_y=ground_y, excitement=0.75 if t < trip_t else 0.25)
        draw_pitch_lines(d, cam, ground_y=ground_y, spot_x=540)
        if t < trip_t:
            p = ease_out_cubic((t - 17.0) / 1.18)
            hx = lerp(220, 580, p)
            draw_shadow(d, cam, hx, ground_y, 95, 18)
            for k in range(4):
                px, py = cam.pt(hx - 40 - k * 34, ground_y - 10 - k * 6)
                draw_circle(d, px, py, cam.r(18 - k * 2.5), fill=(210, 232, 218))
            draw_hero(d, cam, hx, ground_y - 82, scale=1.02, t=t,
                      torso_ang=-14, head_tilt=-6, l_hip=-75, l_knee=128, r_hip=28, r_knee=112,
                      l_sh=-125, l_el=-10, r_sh=125, r_el=10, expr="grin", scarf_dir=-1.0, scarf_wave=1.8)
        else:
            p = clamp((t - trip_t) / 1.82)
            hx = lerp(560, 680, ease_out_cubic(p))
            arc = math.sin(clamp(p / 0.38) * math.pi) * 145.0
            draw_shadow(d, cam, hx, ground_y, 85, 17)
            draw_hero(d, cam, hx, ground_y - 78 - arc, scale=1.0, t=t,
                      torso_ang=p * 540.0, head_tilt=18, l_hip=-40, l_knee=75, r_hip=40, r_knee=65,
                      l_sh=-110, l_el=-40, r_sh=110, r_el=40, expr="dizzy", scarf_dir=-1.0, scarf_wave=2.2)
            pop = ease_out_back(clamp((t - 18.25) / 0.35))
            draw_text_badge(d, "Efsane... neredeyse", W / 2, 340, size=74 * pop,
                            fill=WHITE, stroke_color=INK, stroke_w=0,
                            badge_bg=INK, badge_outline=SCARF_YELLOW, pad_x=44, pad_y=26)

    return img


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    stills_arg = next((a for a in sys.argv[1:] if a.startswith("--stills=")), None)
    if stills_arg:
        times = [float(x) for x in stills_arg.split("=", 1)[1].split(",")]
        tw, th = 270, 480
        cols = min(len(times), 4)
        rows = math.ceil(len(times) / cols)
        sheet = Image.new("RGB", (cols * tw, rows * th), (20, 24, 42))
        for i, tt in enumerate(times):
            fr = render_frame(tt).resize((tw, th), Image.Resampling.LANCZOS)
            sheet.paste(fr, ((i % cols) * tw, (i // cols) * th))
        out_sheet = os.path.join(here, "preview_stills.jpg")
        sheet.save(out_sheet, quality=90)
        print(f"OK stills saved: {out_sheet}")
        return

    audio_path = os.path.join(here, "audio.wav")
    out_mp4 = os.path.join(here, "penalti_cop_adam.mp4")
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "-", "-i", audio_path,
        "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "256k", "-shortest", out_mp4,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for idx in range(TOTAL_FRAMES):
        t = idx / FPS
        proc.stdin.write(render_frame(t).tobytes())
        if idx % 120 == 0:
            print(f"frame {idx}/{TOTAL_FRAMES} ({t:.1f}s)", flush=True)
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"ffmpeg exited with {rc}")
    print(f"OK video saved: {out_mp4}")


if __name__ == "__main__":
    main()
