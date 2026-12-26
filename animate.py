"""animate.py — 20-second articulated stick-figure penalty animation (1080x1920, 60fps, H.264).
Uses Python Pillow for crisp vector-like rendering with bold black ink on white background,
piped directly to FFmpeg with audio.wav.

Usage:
  python3 animate.py --stills=1.2,4.5,6.2,9.5,12.3,15.2,17.6,19.1   # contact sheet preview
  python3 animate.py                                                 # full 1080x1920 60fps MP4
"""
import math
import os
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
FPS = 60
DUR = 20.0
TOTAL_FRAMES = int(FPS * DUR)

# Palette (clean white background, bold ink, yellow-red scarf, blue gloves)
BG = (255, 255, 255)
INK = (18, 16, 22)
FIELD_LINE = (205, 212, 222)
SHADOW = (224, 230, 238)
NET_GRAY = (120, 128, 140)
GOAL_POST = (36, 40, 48)

SCARF_YELLOW = (244, 196, 48)
SCARF_RED = (217, 43, 43)
GLOVE_BLUE = (30, 111, 217)
GLOVE_LIGHT = (98, 168, 255)
KEEPER_BAND = (26, 86, 178)

FIRE_ORANGE = (255, 118, 24)
FIRE_YELLOW = (255, 218, 68)
FIRE_RED = (228, 42, 34)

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


def draw_shadow(d, cam, x, y, rx, ry=16):
    px, py = cam.pt(x, y)
    srx, sry = cam.r(rx), cam.r(ry)
    d.ellipse([px - srx, py - sry, px + srx, py + sry], fill=SHADOW)


# --- Field & Goal ---
def draw_field(d, cam, ground_y=1340, spot_x=540):
    # Subtle horizon line
    _, hy = cam.pt(0, ground_y - 420)
    d.line([(0, hy), (W, hy)], fill=(235, 239, 244), width=3)

    # Penalty box perspective lines
    p1 = cam.pt(-200, ground_y - 120)
    p2 = cam.pt(1300, ground_y - 120)
    d.line([p1, p2], fill=FIELD_LINE, width=max(2, int(cam.r(6))))

    # Ground line
    g1 = cam.pt(-300, ground_y)
    g2 = cam.pt(1500, ground_y)
    d.line([g1, g2], fill=FIELD_LINE, width=max(2, int(cam.r(8))))

    # Penalty spot
    sp = cam.pt(spot_x, ground_y)
    rx, ry = cam.r(24), cam.r(9)
    d.ellipse([sp[0] - rx, sp[1] - ry, sp[0] + rx, sp[1] + ry], fill=INK)


def draw_goal(d, cam, gx=540, gy=1180, gw=680, gh=400, net_bulge=0.0):
    x0 = gx - gw / 2
    x1 = gx + gw / 2
    y0 = gy - gh
    y1 = gy
    depth = 150

    # Back net lines with optional bulge (when ball + keeper smash in!)
    cols = 10
    rows = 6
    for i in range(cols + 1):
        u = i / cols
        fx = lerp(x0, x1, u)
        bulge_amt = math.sin(u * math.pi) * net_bulge
        bx, by = cam.pt(fx, y0 - depth * 0.15 - bulge_amt * 0.2)
        tx, ty = cam.pt(fx, y1 - depth * 0.05 + bulge_amt * 0.15)
        mx, my = cam.pt(fx + math.sin((u - 0.5) * math.pi) * bulge_amt * 0.25,
                        lerp(y0, y1, 0.5) - bulge_amt * 0.45)
        d.line([(bx, by), (mx, my), (tx, ty)], fill=NET_GRAY, width=max(1, int(cam.r(3.5))))

    for j in range(rows + 1):
        v = j / rows
        fy = lerp(y0, y1, v)
        bulge_y = math.sin(v * math.pi) * net_bulge
        pts = []
        for s in range(9):
            u = s / 8.0
            px = lerp(x0, x1, u)
            py = fy - math.sin(u * math.pi) * bulge_y * 0.55
            pts.append(cam.pt(px, py))
        d.line(pts, fill=NET_GRAY, width=max(1, int(cam.r(3.5))))

    # Goal frame (bold posts & crossbar)
    pw = cam.r(20)
    thick_line(d, cam.pt(x0, y1), cam.pt(x0, y0), pw, GOAL_POST)
    thick_line(d, cam.pt(x1, y1), cam.pt(x1, y0), pw, GOAL_POST)
    thick_line(d, cam.pt(x0, y0), cam.pt(x1, y0), pw, GOAL_POST)


# --- Soccer ball (clean geometric, no club logos) ---
def draw_ball(d, cam, x, y, rad=34, rot=0.0, fire_strength=0.0, vx=1.0, vy=0.0):
    px, py = cam.pt(x, y)
    r = cam.r(rad)

    if fire_strength > 0.01:
        # Fireball comet trail behind direction (vx, vy)
        mag = math.hypot(vx, vy) + 1e-6
        dx, dy = -vx / mag, -vy / mag
        for i in range(14, 0, -1):
            frac = i / 14.0
            tx = px + dx * r * frac * 6.5 * fire_strength
            ty = py + dy * r * frac * 6.5 * fire_strength + math.sin(rot * 3 + i) * r * 0.22 * frac
            tr = r * (1.28 - frac * 0.85) * (0.85 + 0.3 * fire_strength)
            if i > 9:
                col = FIRE_RED
            elif i > 4:
                col = FIRE_ORANGE
            else:
                col = FIRE_YELLOW
            draw_circle(d, tx, ty, tr, fill=col, outline=INK if i == 14 else None, width=cam.r(5) if i == 14 else 0)
        # Outer flame aura
        draw_circle(d, px, py, r * (1.42 + 0.15 * math.sin(rot * 8)), fill=FIRE_ORANGE, outline=INK, width=cam.r(7))
        draw_circle(d, px, py, r * 1.18, fill=FIRE_YELLOW)

    # White ball with bold ink border & rotating pentagon hints
    draw_circle(d, px, py, r, fill=BG, outline=INK, width=cam.r(8))
    for k in range(3):
        ang = rot + k * (2 * math.pi / 3)
        sx = px + math.cos(ang) * r * 0.45
        sy = py + math.sin(ang) * r * 0.45
        draw_circle(d, sx, sy, r * 0.24, fill=INK)


# --- Articulated Stick Figures ---
def joint_pt(ox, oy, length, angle_deg):
    rad = math.radians(angle_deg)
    return ox + math.sin(rad) * length, oy + math.cos(rad) * length


def draw_scarf(d, cam, neck_x, neck_y, t, dir_x=-1.0, wave=1.0, scale=1.0):
    """Flowing yellow-and-red striped scarf wrapped around neck with two trailing tails."""
    lw = cam.r(24 * scale)
    # Collar wrap
    c0 = cam.pt(neck_x - 32 * scale, neck_y + 4 * scale)
    c1 = cam.pt(neck_x + 32 * scale, neck_y + 10 * scale)
    thick_line(d, c0, c1, lw, SCARF_RED)
    thick_line(d, cam.pt(neck_x - 10 * scale, neck_y + 6 * scale),
               cam.pt(neck_x + 12 * scale, neck_y + 8 * scale), lw, SCARF_YELLOW)
    # Outline collar softly
    d.line([c0, c1], fill=INK, width=max(1, int(cam.r(4 * scale))))

    # Trailing tail segments
    segs = 6
    px, py = neck_x + dir_x * 16 * scale, neck_y + 10 * scale
    pts = [(px, py)]
    for i in range(1, segs + 1):
        px += dir_x * (22 * scale)
        py += math.sin(t * 9.5 + i * 0.85) * (12 * wave * scale) + 6 * scale
        pts.append((px, py))

    for i in range(segs):
        col = SCARF_YELLOW if i % 2 == 0 else SCARF_RED
        a = cam.pt(*pts[i])
        b = cam.pt(*pts[i + 1])
        thick_line(d, a, b, cam.r((28 - i * 1.8) * scale), INK)
        thick_line(d, a, b, cam.r((20 - i * 1.6) * scale), col)


def draw_hero(d, cam, hip_x, hip_y, scale=1.0, t=0.0,
              torso_ang=0.0, head_tilt=0.0,
              l_hip=-16, l_knee=6, r_hip=16, r_knee=6,
              l_sh=-28, l_el=-18, r_sh=28, r_el=18,
              expr="normal", scarf_dir=-1.0, scarf_wave=1.0):
    """Consistent yellow-red scarfed stick-figure hero."""
    lw = cam.r(20 * scale)
    torso_len = 135 * scale
    thigh_len = 92 * scale
    shin_len = 92 * scale
    uarm_len = 74 * scale
    farm_len = 68 * scale
    head_r = 56 * scale

    # Neck & head
    neck_x, neck_y = joint_pt(hip_x, hip_y, torso_len, 180 + torso_ang)
    head_x, head_y = joint_pt(neck_x, neck_y, head_r + 12 * scale, 180 + torso_ang + head_tilt)

    # Legs (angles: 0=down, positive=right, negative=left)
    lk_x, lk_y = joint_pt(hip_x, hip_y, thigh_len, l_hip)
    lf_x, lf_y = joint_pt(lk_x, lk_y, shin_len, l_hip + l_knee)
    rk_x, rk_y = joint_pt(hip_x, hip_y, thigh_len, r_hip)
    rf_x, rf_y = joint_pt(rk_x, rk_y, shin_len, r_hip + r_knee)

    # Arms from shoulder (near neck)
    sh_x, sh_y = lerp(hip_x, neck_x, 0.86), lerp(hip_y, neck_y, 0.86)
    le_x, le_y = joint_pt(sh_x, sh_y, uarm_len, l_sh)
    lh_x, lh_y = joint_pt(le_x, le_y, farm_len, l_sh + l_el)
    re_x, re_y = joint_pt(sh_x, sh_y, uarm_len, r_sh)
    rh_x, rh_y = joint_pt(re_x, re_y, farm_len, r_sh + r_el)

    # Draw scarf behind/around neck
    draw_scarf(d, cam, sh_x, sh_y, t, dir_x=scarf_dir, wave=scarf_wave, scale=scale)

    # Body limbs
    thick_line(d, cam.pt(hip_x, hip_y), cam.pt(lk_x, lk_y), lw)
    thick_line(d, cam.pt(lk_x, lk_y), cam.pt(lf_x, lf_y), lw)
    thick_line(d, cam.pt(hip_x, hip_y), cam.pt(rk_x, rk_y), lw)
    thick_line(d, cam.pt(rk_x, rk_y), cam.pt(rf_x, rf_y), lw)

    thick_line(d, cam.pt(hip_x, hip_y), cam.pt(neck_x, neck_y), lw * 1.15)
    thick_line(d, cam.pt(sh_x, sh_y), cam.pt(le_x, le_y), lw * 0.9)
    thick_line(d, cam.pt(le_x, le_y), cam.pt(lh_x, lh_y), lw * 0.85)
    thick_line(d, cam.pt(sh_x, sh_y), cam.pt(re_x, re_y), lw * 0.9)
    thick_line(d, cam.pt(re_x, re_y), cam.pt(rh_x, rh_y), lw * 0.85)

    # Head
    hx, hy = cam.pt(head_x, head_y)
    hr = cam.r(head_r)
    draw_circle(d, hx, hy, hr, fill=BG, outline=INK, width=cam.r(16 * scale))

    # Eyes & expression
    ex_off = hr * 0.28
    ey_off = -hr * 0.06
    look_x = hr * 0.14
    if expr == "narrow":
        # Fierce determined narrowed eyes
        for side in (-1, 1):
            ex = hx + look_x + side * ex_off
            ey = hy + ey_off
            d.rectangle([ex - hr * 0.16, ey - hr * 0.05, ex + hr * 0.16, ey + hr * 0.07], fill=INK)
            # Slanted angry brow
            b_in = ey - hr * 0.12
            b_out = ey - hr * 0.26
            p_a = (ex - side * hr * 0.16, b_in)
            p_b = (ex + side * hr * 0.20, b_out)
            thick_line(d, p_a, p_b, cam.r(9 * scale))
        # Serious flat mouth
        thick_line(d, (hx + look_x - hr * 0.22, hy + hr * 0.34),
                   (hx + look_x + hr * 0.22, hy + hr * 0.30), cam.r(7 * scale))
    elif expr == "grin":
        for side in (-1, 1):
            draw_circle(d, hx + look_x + side * ex_off, hy + ey_off, hr * 0.12, fill=INK)
        d.arc([hx + look_x - hr * 0.30, hy + hr * 0.08, hx + look_x + hr * 0.30, hy + hr * 0.50],
              start=10, end=170, fill=INK, width=max(2, int(cam.r(8 * scale))))
    elif expr == "dizzy":
        for side in (-1, 1):
            cx = hx + side * ex_off
            cy = hy + ey_off
            s = hr * 0.16
            thick_line(d, (cx - s, cy - s), (cx + s, cy + s), cam.r(7 * scale))
            thick_line(d, (cx - s, cy + s), (cx + s, cy - s), cam.r(7 * scale))
        draw_circle(d, hx, hy + hr * 0.36, hr * 0.12, fill=BG, outline=INK, width=cam.r(6 * scale))
        # Little spinning dizzy stars above head
        for k in range(3):
            ang = t * 5.0 + k * (2 * math.pi / 3)
            sx = hx + math.cos(ang) * hr * 1.15
            sy = hy - hr * 1.15 + math.sin(ang) * hr * 0.32
            draw_circle(d, sx, sy, hr * 0.14, fill=SCARF_YELLOW, outline=INK, width=cam.r(4 * scale))
    else:
        # Normal / focused eyes
        for side in (-1, 1):
            draw_circle(d, hx + look_x + side * ex_off, hy + ey_off, hr * 0.11, fill=INK)
        d.arc([hx + look_x - hr * 0.20, hy + hr * 0.16, hx + look_x + hr * 0.20, hy + hr * 0.38],
              start=20, end=160, fill=INK, width=max(2, int(cam.r(6 * scale))))


def draw_keeper(d, cam, hip_x, hip_y, scale=1.0, t=0.0,
                torso_ang=0.0, head_tilt=0.0,
                l_hip=-20, l_knee=8, r_hip=20, r_knee=8,
                l_sh=-55, l_el=-25, r_sh=55, r_el=25,
                expr="smug"):
    """Consistent blue-gloved goalkeeper stick figure."""
    lw = cam.r(21 * scale)
    torso_len = 140 * scale
    thigh_len = 92 * scale
    shin_len = 92 * scale
    uarm_len = 76 * scale
    farm_len = 68 * scale
    head_r = 56 * scale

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

    # Limbs
    thick_line(d, cam.pt(hip_x, hip_y), cam.pt(lk_x, lk_y), lw)
    thick_line(d, cam.pt(lk_x, lk_y), cam.pt(lf_x, lf_y), lw)
    thick_line(d, cam.pt(hip_x, hip_y), cam.pt(rk_x, rk_y), lw)
    thick_line(d, cam.pt(rk_x, rk_y), cam.pt(rf_x, rf_y), lw)

    thick_line(d, cam.pt(hip_x, hip_y), cam.pt(neck_x, neck_y), lw * 1.2)
    thick_line(d, cam.pt(sh_x, sh_y), cam.pt(le_x, le_y), lw * 0.95)
    thick_line(d, cam.pt(le_x, le_y), cam.pt(lh_x, lh_y), lw * 0.9)
    thick_line(d, cam.pt(sh_x, sh_y), cam.pt(re_x, re_y), lw * 0.95)
    thick_line(d, cam.pt(re_x, re_y), cam.pt(rh_x, rh_y), lw * 0.9)

    # Oversized BLUE goalkeeper gloves!
    gr = cam.r(34 * scale)
    for gx, gy in ((lh_x, lh_y), (rh_x, rh_y)):
        px, py = cam.pt(gx, gy)
        draw_circle(d, px, py, gr, fill=GLOVE_BLUE, outline=INK, width=cam.r(10 * scale))
        draw_circle(d, px - gr * 0.22, py - gr * 0.22, gr * 0.34, fill=GLOVE_LIGHT)

    # Head + blue headband accent so keeper is instantly recognizable
    hx, hy = cam.pt(head_x, head_y)
    hr = cam.r(head_r)
    draw_circle(d, hx, hy, hr, fill=BG, outline=INK, width=cam.r(16 * scale))
    d.arc([hx - hr * 0.98, hy - hr * 0.98, hx + hr * 0.98, hy + hr * 0.98],
          start=200, end=340, fill=KEEPER_BAND, width=max(3, int(cam.r(18 * scale))))

    ex_off = hr * 0.28
    ey_off = -hr * 0.02
    if expr == "shock":
        for side in (-1, 1):
            draw_circle(d, hx + side * ex_off, hy + ey_off, hr * 0.22, fill=BG, outline=INK, width=cam.r(6 * scale))
            draw_circle(d, hx + side * ex_off, hy + ey_off, hr * 0.08, fill=INK)
        draw_circle(d, hx, hy + hr * 0.38, hr * 0.20, fill=INK)
    else:
        # Smug taunting grin
        for side in (-1, 1):
            draw_circle(d, hx + side * ex_off, hy + ey_off, hr * 0.11, fill=INK)
        d.arc([hx - hr * 0.30, hy + hr * 0.10, hx + hr * 0.30, hy + hr * 0.46],
              start=10, end=170, fill=INK, width=max(2, int(cam.r(8 * scale))))


# --- Comic FX & Captions ---
def draw_speed_lines(d, cx, cy, count=18, r_in=260, r_out=780, color=INK, width=6, seed=0.0):
    for i in range(count):
        ang = seed + i * (2 * math.pi / count)
        ri = r_in + (i % 3) * 45
        ro = r_out + (i % 2) * 140
        p1 = (cx + math.cos(ang) * ri, cy + math.sin(ang) * ri)
        p2 = (cx + math.cos(ang) * ro, cy + math.sin(ang) * ro)
        d.line([p1, p2], fill=color, width=max(1, int(width)))


def draw_text_badge(d, text, x, y, size=110, fill=INK, stroke_color=BG, stroke_w=10,
                    badge_bg=None, badge_outline=INK, pad_x=42, pad_y=18):
    font = get_font(size)
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    if badge_bg is not None:
        r = [x - tw / 2 - pad_x, y - th / 2 - pad_y, x + tw / 2 + pad_x, y + th / 2 + pad_y]
        d.rounded_rectangle(r, radius=28, fill=badge_bg, outline=badge_outline, width=10)
    d.text((x - tw / 2, y - th / 2 - bbox[1] * 0.25), text, font=font, fill=fill,
           stroke_width=int(stroke_w), stroke_fill=stroke_color)


# --- Frame renderer ---
def render_frame(t):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    ground_y = 1380

    # ==========================================================
    # SCENE 1 (0 - 3s): Ball placed on penalty spot, slow zoom. "90+5"
    # ==========================================================
    if t < 3.0:
        u = t / 3.0
        cam = Cam(cx=540, cy=1190, zoom=lerp(1.0, 1.24, ease_in_out(u)))
        draw_field(d, cam, ground_y=ground_y, spot_x=540)
        draw_goal(d, cam, gx=540, gy=980, gw=520, gh=300)

        # Distant keeper waiting
        draw_shadow(d, cam, 540, 995, 42, 10)
        draw_keeper(d, cam, 540, 860, scale=0.62, t=t,
                    l_sh=-48, l_el=-20, r_sh=48, r_el=20, expr="smug")

        # Hero bends down to place the ball (0..1.5s), then stands tall (1.5..3.0s)
        if t < 1.5:
            bend = ease_in_out(t / 1.1)
            ball_y = lerp(ground_y - 160, ground_y - 34, ease_in_out(clamp(t / 1.35)))
        else:
            bend = 1.0 - ease_in_out((t - 1.5) / 1.0)
            ball_y = ground_y - 34

        draw_shadow(d, cam, 380, ground_y, 70, 16)
        draw_shadow(d, cam, 540, ground_y, 40, 12)
        draw_ball(d, cam, 540, ball_y, rad=34, rot=t * 0.4)
        draw_hero(d, cam, 385 + bend * 40, ground_y - 172 + bend * 28, scale=1.0, t=t,
                  torso_ang=bend * 58, head_tilt=bend * 12,
                  l_hip=-24 + bend * 10, l_knee=10 + bend * 22,
                  r_hip=18 - bend * 12, r_knee=8 + bend * 28,
                  l_sh=-20, l_el=-10,
                  r_sh=45 + bend * 15, r_el=12 - bend * 10,
                  expr="normal", scarf_dir=-1.0, scarf_wave=0.8)

        # Pulsing "90+5" badge at top
        pulse = 1.0 + 0.04 * math.sin(t * 7.0)
        draw_text_badge(d, "90+5", W / 2, 260, size=116 * pulse,
                        fill=SCARF_RED, stroke_color=BG, stroke_w=0,
                        badge_bg=SCARF_YELLOW, badge_outline=INK, pad_x=54, pad_y=24)

    # ==========================================================
    # SCENE 2 (3 - 7s): Keeper taunts with dance, hero narrows eyes
    # ==========================================================
    elif t < 7.0:
        if t < 5.2:
            # Keeper taunting dance!
            u = (t - 3.0) / 2.2
            cam = Cam(cx=540, cy=1050, zoom=lerp(1.12, 1.32, ease_in_out(u)))
            draw_field(d, cam, ground_y=ground_y, spot_x=540)
            draw_goal(d, cam, gx=540, gy=1180, gw=720, gh=420)

            beat = (t - 3.0) * 6.8
            sway = math.sin(beat) * 32
            bounce = abs(math.cos(beat)) * 22
            draw_shadow(d, cam, 540 + sway, 1205, 85, 18)
            draw_keeper(d, cam, 540 + sway, 1010 - bounce, scale=1.08, t=t,
                        torso_ang=math.sin(beat) * 14, head_tilt=-math.sin(beat) * 12,
                        l_hip=-24 + math.sin(beat) * 26, l_knee=14,
                        r_hip=24 + math.sin(beat) * 26, r_knee=14,
                        l_sh=-115 + math.sin(beat * 2) * 38, l_el=-30,
                        r_sh=115 - math.sin(beat * 2) * 38, r_el=30,
                        expr="smug")
        else:
            # Close-up on Hero narrowing eyes!
            u = (t - 5.2) / 1.8
            cam = Cam(cx=540, cy=1060, zoom=lerp(1.35, 1.65, ease_in_out(u)))
            draw_field(d, cam, ground_y=ground_y, spot_x=780)
            draw_shadow(d, cam, 540, ground_y, 90, 20)
            draw_hero(d, cam, 540, ground_y - 172, scale=1.18, t=t,
                      torso_ang=6, head_tilt=4,
                      l_hip=-16, l_knee=4, r_hip=18, r_knee=4,
                      l_sh=-22, l_el=-18, r_sh=22, r_el=18,
                      expr="narrow", scarf_dir=-1.0, scarf_wave=1.6)
            # Subtle dramatic focus lines around hero
            draw_speed_lines(d, W / 2, H / 2 - 80, count=14, r_in=340, r_out=760,
                             color=(210, 215, 224), width=5, seed=t * 0.4)

    # ==========================================================
    # SCENE 3 (7 - 11s): Back up & sprint forward, accelerating tempo + heartbeat pulse
    # ==========================================================
    elif t < 11.0:
        u = (t - 7.0) / 4.0
        # Heartbeat pulse zoom synced roughly with audio.py
        hb_pulse = max(0.0, math.sin(t * (7.0 + u * 8.0))) ** 6 * (0.04 + 0.05 * u)
        cam = Cam(cx=lerp(420, 560, ease_in_cubic(u)), cy=1170, zoom=1.02 + u * 0.14 + hb_pulse)
        draw_field(d, cam, ground_y=ground_y, spot_x=860)
        draw_ball(d, cam, 860, ground_y - 34, rad=34, rot=0.0)

        if t < 8.15:
            # Backing up
            b = ease_in_out((t - 7.0) / 1.15)
            hx = lerp(420, 140, b)
            stride = math.sin(t * 9.0) * 24
            torso = -8
        else:
            # Accelerating sprint forward!
            r = (t - 8.15) / 2.85
            hx = lerp(140, 700, ease_in_cubic(r))
            stride = math.sin(r * r * 30.0) * 44
            torso = 24 + r * 14
            # Speed lines ramp up
            if r > 0.2:
                draw_speed_lines(d, W * 0.55, H * 0.62, count=16, r_in=320, r_out=860,
                                 color=(200, 206, 216), width=5 + r * 5, seed=t * 1.4)

        draw_shadow(d, cam, hx, ground_y, 72, 16)
        draw_shadow(d, cam, 860, ground_y, 38, 11)
        draw_hero(d, cam, hx, ground_y - 170 - abs(stride) * 0.25, scale=1.0, t=t,
                  torso_ang=torso, head_tilt=4,
                  l_hip=-stride, l_knee=max(0, stride * 0.6),
                  r_hip=stride, r_knee=max(0, -stride * 0.6),
                  l_sh=stride * 0.9, l_el=-35,
                  r_sh=-stride * 0.9, r_el=35,
                  expr="narrow", scarf_dir=-1.0, scarf_wave=1.2 + u * 1.8)

    # ==========================================================
    # SCENE 4 (11 - 14s): Slow-motion KICK! Massive screen shake on impact
    # ==========================================================
    elif t < 14.0:
        impact_t = 12.25
        # Screen shake right at kick impact
        if t >= impact_t:
            dt_i = t - impact_t
            shake = math.exp(-dt_i * 5.2) * 48.0
            sx = math.sin(dt_i * 95.0) * shake
            sy = math.cos(dt_i * 112.0) * shake
        else:
            sx = sy = 0.0

        zoom = lerp(1.18, 1.38, ease_in_out(clamp((t - 11.0) / 1.25)))
        cam = Cam(cx=640, cy=1200, zoom=zoom, sx=sx, sy=sy)
        draw_field(d, cam, ground_y=ground_y, spot_x=680)

        # Windup (11.0 -> 12.25), Strike (12.25 -> 14.0) in silky slow-mo
        if t < impact_t:
            w = ease_in_out((t - 11.0) / 1.25)
            r_hip = lerp(-20, -68, w)
            r_knee = lerp(10, 52, w)
            torso = lerp(18, -14, w)
            bx, by, brot, fire = 680, ground_y - 34, 0.0, 0.0
        else:
            s = ease_out_cubic((t - impact_t) / 1.75)
            r_hip = lerp(-68, 72, ease_out_back(clamp((t - impact_t) / 0.55)))
            r_knee = lerp(52, 8, clamp((t - impact_t) / 0.45))
            torso = lerp(-14, 34, clamp((t - impact_t) / 0.45))
            bx = lerp(680, 1280, s)
            by = lerp(ground_y - 34, ground_y - 260, s)
            brot = s * 16.0
            fire = clamp((t - impact_t) / 0.35)

        draw_shadow(d, cam, 520, ground_y, 82, 18)
        draw_hero(d, cam, 520, ground_y - 168, scale=1.05, t=t,
                  torso_ang=torso, head_tilt=10,
                  l_hip=-24, l_knee=16, r_hip=r_hip, r_knee=r_knee,
                  l_sh=-55, l_el=-25, r_sh=62, r_el=20,
                  expr="narrow", scarf_dir=-1.0, scarf_wave=2.0)
        draw_ball(d, cam, bx, by, rad=36, rot=brot, fire_strength=fire, vx=1.0, vy=-0.35)

        # Impact shockwave ring right after kick!
        if impact_t <= t < impact_t + 0.55:
            p = (t - impact_t) / 0.55
            px, py = cam.pt(680, ground_y - 34)
            rr = cam.r(lerp(20, 320, ease_out_cubic(p)))
            draw_circle(d, px, py, rr, fill=None, outline=FIRE_ORANGE if p < 0.35 else INK,
                        width=max(2, int((1.0 - p) * 26)))
            draw_speed_lines(d, px, py, count=20, r_in=rr * 0.6, r_out=rr * 1.6,
                             color=INK, width=max(2, int((1.0 - p) * 10)), seed=0.3)

    # ==========================================================
    # SCENE 5 (14 - 17s): Fireball blasts keeper into the net! "GOL!"
    # ==========================================================
    elif t < 17.0:
        hit_t = 14.35
        if t >= hit_t:
            dt_h = t - hit_t
            shake = math.exp(-dt_h * 4.5) * 42.0
            sx = math.sin(dt_h * 88.0) * shake
            sy = math.cos(dt_h * 104.0) * shake
        else:
            sx = sy = 0.0

        cam = Cam(cx=540, cy=1050, zoom=1.06 + clamp((t - 14.0) / 3.0) * 0.08, sx=sx, sy=sy)
        draw_field(d, cam, ground_y=ground_y, spot_x=540)

        bulge = 0.0
        if t < hit_t:
            p = (t - 14.0) / 0.35
            bx = lerp(120, 540, ease_in_cubic(p))
            by = lerp(1220, 990, p)
            kx, ky, k_ang = 540, 1010, 0.0
            k_expr = "shock"
        else:
            p = ease_out_cubic(clamp((t - hit_t) / 0.75))
            bulge = math.sin(clamp((t - hit_t) / 0.9) * math.pi * 0.85) * 140.0
            bx = lerp(540, 560, p)
            by = lerp(990, 960, p)
            kx = lerp(540, 585, p)
            ky = lerp(1010, 945, p)
            k_ang = lerp(0, 78, p)
            k_expr = "shock"

        draw_goal(d, cam, gx=540, gy=1180, gw=740, gh=430, net_bulge=bulge)
        draw_keeper(d, cam, kx, ky, scale=1.02, t=t,
                    torso_ang=k_ang, head_tilt=k_ang * 0.3,
                    l_hip=-38, l_knee=22, r_hip=42, r_knee=26,
                    l_sh=-95, l_el=-20, r_sh=95, r_el=20,
                    expr=k_expr)
        draw_ball(d, cam, bx, by, rad=42, rot=t * 20.0, fire_strength=1.15, vx=1.0, vy=-0.2)

        if t >= hit_t:
            pop = ease_out_back(clamp((t - hit_t) / 0.32))
            draw_speed_lines(d, W / 2, H * 0.50, count=20, r_in=310, r_out=790,
                             color=FIRE_YELLOW, width=10, seed=t * 0.6)
            draw_text_badge(d, "GOL!", W / 2, 310, size=190 * pop,
                            fill=SCARF_RED, stroke_color=INK, stroke_w=12,
                            badge_bg=SCARF_YELLOW, badge_outline=INK, pad_x=70, pad_y=28)

    # ==========================================================
    # SCENE 6 (17 - 20s): Knee-slide celebration -> trips & rolls! "Efsane... neredeyse"
    # ==========================================================
    else:
        trip_t = 18.18
        cam = Cam(cx=540, cy=1200, zoom=1.08 + (t - 17.0) * 0.04)
        draw_field(d, cam, ground_y=ground_y, spot_x=540)

        if t < trip_t:
            # Smooth triumphant knee slide!
            p = ease_out_cubic((t - 17.0) / 1.18)
            hx = lerp(220, 620, p)
            draw_shadow(d, cam, hx, ground_y, 92, 16)
            # Little turf/dust puffs behind knees
            for k in range(4):
                px, py = cam.pt(hx - 40 - k * 34, ground_y - 10 - k * 6)
                draw_circle(d, px, py, cam.r(18 - k * 2.5), fill=SHADOW)
            draw_hero(d, cam, hx, ground_y - 82, scale=1.02, t=t,
                      torso_ang=-14, head_tilt=-6,
                      l_hip=-75, l_knee=128, r_hip=28, r_knee=112,
                      l_sh=-125, l_el=-10, r_sh=125, r_el=10,
                      expr="grin", scarf_dir=-1.0, scarf_wave=1.8)
        else:
            # Trips over invisible tuft & rolls comically!
            p = clamp((t - trip_t) / 1.82)
            hx = lerp(560, 680, ease_out_cubic(p))
            arc = math.sin(clamp(p / 0.38) * math.pi) * 145.0
            hy = ground_y - 78 - arc
            spin = p * 540.0
            draw_shadow(d, cam, hx, ground_y, 82, 16)
            draw_hero(d, cam, hx, hy, scale=1.0, t=t,
                      torso_ang=spin, head_tilt=18,
                      l_hip=-40, l_knee=75, r_hip=40, r_knee=65,
                      l_sh=-110, l_el=-40, r_sh=110, r_el=40,
                      expr="dizzy", scarf_dir=-1.0, scarf_wave=2.2)

            # Comical text appears right as he trips
            pop = ease_out_back(clamp((t - 18.25) / 0.35))
            draw_text_badge(d, "Efsane... neredeyse", W / 2, 340, size=74 * pop,
                            fill=BG, stroke_color=INK, stroke_w=0,
                            badge_bg=INK, badge_outline=SCARF_YELLOW, pad_x=44, pad_y=26)

    return img


def main():
    here = os.path.dirname(os.path.abspath(__file__))
    # Check for --stills preview mode
    stills_arg = next((a for a in sys.argv[1:] if a.startswith("--stills=")), None)
    if stills_arg:
        times = [float(x) for x in stills_arg.split("=", 1)[1].split(",")]
        tw, th = 270, 480
        cols = min(len(times), 4)
        rows = math.ceil(len(times) / cols)
        sheet = Image.new("RGB", (cols * tw, rows * th), (240, 240, 240))
        for i, tt in enumerate(times):
            fr = render_frame(tt).resize((tw, th), Image.Resampling.LANCZOS)
            sheet.paste(fr, ((i % cols) * tw, (i // cols) * th))
        out_sheet = os.path.join(here, "preview_stills.jpg")
        sheet.save(out_sheet, quality=90)
        print(f"OK stills saved: {out_sheet}")
        return

    # Full 1080x1920 60fps MP4 render piped to FFmpeg
    audio_path = os.path.join(here, "audio.wav")
    out_mp4 = os.path.join(here, "penalti_cop_adam.mp4")
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "-",
        "-i", audio_path,
        "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        "-c:a", "aac", "-b:a", "256k",
        "-shortest", out_mp4,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for idx in range(TOTAL_FRAMES):
        t = idx / FPS
        frame = render_frame(t)
        proc.stdin.write(frame.tobytes())
        if idx % 120 == 0:
            print(f"frame {idx}/{TOTAL_FRAMES} ({t:.1f}s)", flush=True)
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"ffmpeg exited with {rc}")
    print(f"OK video saved: {out_mp4}")


if __name__ == "__main__":
    main()
