"""Original vector studies. Regenerate the three self-contained illustrations with Python 3."""

from math import *
from random import Random

r = Random(42)
R = r.uniform
ink = "#103e38"
paper = "#f7edd2"
red = "#ed562e"


def start(bg):
    global svg
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" fill="none">',
        f'<rect width="640" height="400" fill="{bg}"/>',
    ]


def elem(line):
    svg.append(line)


def path(d, f=ink, s="none", w=1, extra=""):
    elem(f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" {extra}/>')


def circle(x, y, rad, f, s="none", w=1):
    elem(
        f'<circle cx="{x}" cy="{y}" r="{rad}" fill="{f}" stroke="{s}" stroke-width="{w}"/>'
    )


def rect(x, y, w, h, f):
    elem(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}"/>')


def line(x, y, a, b, c, w=1, extra=""):
    path(f"M{x:.1f} {y:.1f}L{a:.1f} {b:.1f}", "none", c, w, extra)


def group(t):
    elem(f'<g transform="{t}">')


def end():
    elem("</g>")


def finish(name):
    open(f"assets/{name}.svg", "w").write("\n".join(svg + ["</svg>"]))


def grain(n, colors):
    for c in colors:
        d = ""
        for i in range(n):
            x, y = R(0, 640), R(0, 400)
            a = R(0.3, 1.3)
            d += f"M{x:.1f} {y:.1f}l{a:.1f} -.5 -{a * 0.7:.1f} 1.4z"
        path(d, c, extra='opacity=".35"')


def gull(x, y, s, a, c=ink):
    group(f"translate({x} {y}) rotate({a}) scale({s})")
    path("M-30 -6Q-12 -10 0 0Q11 -11 30 -9Q10 -6 1 6H-1Q-13 -5 -30 -6Z", c)
    end()


start(paper)
circle(203, 137, 87, red)
for i in range(83):
    x = R(-20, 650)
    y = R(0, 185)
    if (x - 203) ** 2 + (y - 137) ** 2 > 120**2:
        path(
            f"M{x:.1f} {y:.1f}q{R(10, 54):.1f} -2 {R(55, 120):.1f} -1l-42 1.5Z",
            "#e7dab8",
        )
for a in [
    (57, 98, 0.59, -9),
    (93, 70, 0.32, 6),
    (322, 87, 0.55, -21),
    (365, 112, 0.32, 12),
    (522, 88, 0.76, 12),
    (567, 51, 0.49, -12),
    (581, 103, 0.34, -3),
]:
    gull(*a)
# Trees, scrub, and the hill below the monument
for x in range(-10, 670, 6):
    y = 213 - 38 * exp(-(((x - 426) / 107) ** 2)) - 9 * sin(x / 31) + R(-4, 6)
    circle(x, round(y), R(5, 13), ink)
    rect(x, round(y), 8, 250 - int(y), ink)
for i in range(750):
    x = R(0, 640)
    y = 223 - 38 * exp(-(((x - 426) / 107) ** 2)) - 9 * sin(x / 31) + R(-12, 15)
    line(x, y, x + R(1, 6), y - 2, paper, 0.9)
# Pilgrim Monument
group("translate(428 32)")
path(
    "M-16 155L-12 42L-17 36V24H-12V28H-8V24H-5V28H0V24H4V28H8V24H13V28H16V24H18V36L12 42L16 155Z"
)
path("M-10 41H2L4 145L-14 154Z", paper)
path("M-11 29V14H-9V10H-6V14H-3V10H0V14H3V10H6V14H9V10H11V29Z")
rect(-6, 4, 12, 9, ink)
line(0, -7, 0, 8, ink, 1.6)
for x in [-8, -4, 0, 5]:
    rect(x, 17, 2, 7, paper)
for x in [-14, -10, -6, -2, 3, 9, 13]:
    rect(x, 31, 2, 5, paper)
for y in range(45, 150, 3):
    line(-10 - (y - 45) * 0.03, y, R(-7, 3), y - 1, ink, 0.95)
    if y % 2:
        line(5, y, R(6, 11), y - 1, paper, 0.85)
for y in [48, 78, 108, 138]:
    rect(-5, y, 3, 8, ink)
for y in [44, 73, 102, 131]:
    rect(7, y, 2, 6, paper)
line(-13, 39, 11, 39, paper, 1.5)
end()


def house(x, y, w, h, roof, face=paper):
    group(f"translate({x} {y})")
    a = round(w * 0.38)
    rect(3, 0, w - 5, h, ink)
    path(f"M0 1L{a / 2} {-roof}H{w - roof * 0.6}L{w} 1Z", ink, paper, 1.3)
    path(f"M2 0L{a / 2} {-roof + 3}L{a} 1V{h}H2Z", face, ink, 1.4)
    rect(a * 0.45, -3, 2.5, 4, ink)
    for j in range(5, int(h) - 2, 9):
        for i in range(5, a - 2, 6):
            rect(i, j, 3, 5, ink)
        for i in range(a + 4, w - 5, 7):
            rect(i, j, 3, 5, paper)
    for j in range(3, int(h), 4):
        line(a / 2 + 1, j, a - 1, j - 1, ink, 0.55)
    line(a + 1, 1, w - 3, 1, paper, 1)
    end()


for x in range(-15, 660, 32):
    y = r.randint(208, 231)
    house(x, y, r.randint(33, 56), 252 - y, r.randint(7, 15))
# spire
group("translate(311 139)")
path("M-14 102V57L-9 52V39H-11L-7 35L0 3L7 35L11 39H9V52L14 57V102Z", paper, ink, 2.2)
path("M0 6L8 36H0ZM0 40H9V53H0ZM0 56H13V76H0Z")
rect(-6, 41, 3, 8, ink)
line(0, -4, 0, 12, ink, 1.3)
end()
for x in range(-4, 680, 47):
    house(x, r.randint(230, 239), r.randint(46, 69), 24, r.randint(12, 19))
rect(0, 252, 640, 148, ink)
# Sun and wharf reflections
for j in range(640):
    y = R(254, 405)
    x = R(-20, 652)
    w = R(4, 55) * (y / 300)
    c = red if abs(x + w / 2 - 203) < R(20, 98) and r.random() < 0.65 else paper
    path(
        f"M{x:.1f} {y:.1f}l{w * 0.35:.1f} -1.9 {w * 0.65:.1f} .4 -{w * 0.75:.1f} {R(1.8, 4):.1f}Z",
        c,
    )
for x in range(380, 658, 12):
    line(x, 253, x + r.randint(-3, 3), 284, ink, 5)
    line(x - 3, 258, x - 3, 278, paper, 1.3)
    line(x, 254, x + 11, 273, ink, 3)
rect(365, 249, 275, 9, ink)
rect(365, 256, 275, 2, paper)
house(468, 217, 103, 34, 22)
house(550, 220, 106, 31, 24)
line(449, 200, 449, 249, ink, 2)
path("M448 199l-27 4 27 5Z", red)


# A pair of sloops
def sail(x, y, s):
    group(f"translate({x} {y}) scale({s})")
    line(0, -132, 0, 3, ink, 2.4)
    path("M-4 -122L-49 -7L-4 -14Z", paper, ink, 2)
    path("M4 -116Q18 -52 55 -17L4 -14Z", paper, ink, 2)
    path("M-43 -11L-7 -103L-38 -13ZM6 -19L6 -90L11 -21Z")
    path("M-58 -4Q-14 2 48 -6L39 6L-43 9Z", ink, paper, 2)
    line(-37, 13, 39, 11, paper, 2)
    path("M-1 -134l-24 4 24 4Z", ink)
    end()


sail(68, 288, 0.44)
sail(157, 319, 1.14)
sail(353, 292, 0.57)
for x in [155, 351]:
    for i in range(28):
        y = R(335, 395) if x == 155 else R(300, 323)
        a = R(-25, 13)
        line(x + a, y, x + a + R(3, 19), y - 1, paper, 1.8)
for j in range(6):
    y = 346 + j * 11
    for x in range(-50, 700, 80):
        a = y + R(-7, 7)
        path(f"M{x} {a:.1f}q20 -8 45 -4t40 0q-18 6 -44 3t-41 1Z", paper)
grain(1450, [ink, paper])
finish("press")
blue = "#1646e8"
black = "#081d45"
gold = "#ffcf26"
white = "#fffdf2"
orange = "#ff572e"
start(blue)
# Long Point Light in cut paper
circle(373, 178, 135, gold)
for a in [
    (105, 94, 0.79, -9),
    (152, 61, 0.52, 12),
    (545, 121, 0.71, 13),
    (580, 88, 0.43, -6),
]:
    gull(*a, white)
path(
    "M0 300L85 296L140 282L225 275L309 261L415 276L518 281L580 295L640 295V338H0Z",
    white,
)
path("M0 311L112 302L183 295L293 266L423 277L580 304H640V325H0Z", black)
# keeper's shed
path("M350 234L391 207H460L497 234V283H350Z", white)
path("M391 207H461L501 235H427Z", orange)
path("M345 235L389 203L430 235H419L389 212L355 235Z", black)
path("M426 235H493V285H426Z", orange)
rect(376, 246, 23, 37, black)
for x in [439, 466]:
    rect(x, 245, 12, 17, black)
rect(444, 192, 10, 22, orange)
# tower
group("translate(289 0)")
path("M-67 281L-39 133H38L66 281Z", white)
path("M12 137H38L66 281H23Z", blue)
path("M-41 137H39L41 148H-31Z", black)
rect(-51, 126, 102, 12, black)
rect(-29, 84, 58, 42, black)
rect(-21, 90, 42, 30, gold)
rect(-10, 90, 4, 30, black)
rect(8, 90, 4, 30, black)
path("M-37 86L-20 68L0 59L20 68L37 86Z", black)
rect(-2, 38, 4, 29, black)
circle(0, 41, 4.8, black)
for x in range(-48, 49, 12):
    rect(x - 1.5, 105, 3, 21, black)
rect(-50, 102, 100, 4, black)
for y in [164, 207]:
    rect(-20, y, 14, 22, black)
rect(-27, 242, 29, 38, black)
end()
line(171, 161, 171, 287, black, 4)
path("M172 161L96 180L172 193Z", orange)
# graphic tidal bands
for y, c, phase in [
    (304, blue, 0),
    (327, white, 0),
    (345, blue, 0),
    (363, white, 0),
    (381, blue, 0),
    (399, white, 0),
]:
    d = f"M-80 {y}"
    for i in range(6):
        d += "q40 -21 80 0t80 0"
    path(d + "V440H-80Z", c)
finish("signal")
# A schematic of the tip of the Cape. Contours are synthetic.
import numpy as np
import contourpy
from scipy.ndimage import distance_transform_edt, gaussian_filter
from PIL import Image, ImageDraw

navy = "#091d30"
mint = "#66f6d4"
amber = "#ff9850"
start(navy)
coast = [
    (-50, -60),
    (683, -60),
    (690, 215),
    (628, 174),
    (595, 151),
    (560, 115),
    (522, 95),
    (459, 66),
    (429, 62),
    (403, 67),
    (374, 64),
    (336, 71),
    (299, 85),
    (254, 110),
    (214, 142),
    (190, 151),
    (179, 165),
    (179, 186),
    (157, 214),
    (158, 239),
    (177, 265),
    (201, 277),
    (244, 278),
    (267, 271),
    (296, 258),
    (326, 248),
    (345, 231),
    (367, 222),
    (378, 223),
    (376, 232),
    (354, 242),
    (343, 253),
    (324, 263),
    (301, 275),
    (286, 288),
    (270, 295),
    (239, 307),
    (203, 312),
    (166, 314),
    (131, 307),
    (113, 298),
    (83, 277),
    (67, 261),
    (47, 225),
    (37, 190),
    (39, 151),
    (46, 117),
    (60, 80),
    (91, 40),
    (121, 14),
    (155, -11),
    (165, -45),
    (-50, -45),
]
m = Image.new("L", (940, 700))
ImageDraw.Draw(m).polygon([(x + 150, y + 150) for x, y in coast], fill=1)
a = np.asarray(m)
y, x = np.mgrid[-150:550, -150:790]
offset = gaussian_filter(distance_transform_edt(1 - a) - distance_transform_edt(a), 3)
waves = (
    1.8 * np.sin(x / 13 + y / 22)
    + 2.4 * np.cos(x / 25 - y / 16)
    + 1.2 * np.sin(y / 8 + x / 6)
)
offset += waves * 0.47
depth = offset + np.clip(offset / 64, 0, 1) * (
    waves * 1.65 + 12 * np.sin(x / 38 + y / 37) + 7 * np.sin(y / 23 - x / 29)
)
cg = contourpy.contour_generator(
    x=x[100:-100:3, 100:-100:3],
    y=y[100:-100:3, 100:-100:3],
    z=depth[100:-100:3, 100:-100:3],
)
for i in reversed(range(34)):
    for points in cg.lines(7 * i):
        d = "M" + " ".join("%.1f %.1f" % tuple(p) for p in points)
        path(
            d,
            "none",
            mint if i == 0 else "#25c7c5",
            2.3 if i == 0 else (1.25 if i % 5 == 0 else 0.88),
            f'opacity="{1 if i == 0 else max(0.23, 0.83 - i * 0.04):.2f}"',
        )
for x1 in range(20, 650, 80):
    line(x1, 0, x1, 400, "#2d7082", 0.7, 'opacity=".55"')
for y1 in range(40, 401, 80):
    line(0, y1, 640, y1, "#2d7082", 0.7, 'opacity=".55"')
for x1 in range(20, 650, 80):
    for y1 in range(40, 401, 80):
        line(x1 - 4, y1, x1 + 4, y1, "#70afc0", 1)
        line(x1, y1 - 4, x1, y1 + 4, "#70afc0", 1)


def label(x, y, t, c=mint, size=13):
    elem(
        f'<text x="{x}" y="{y}" font-size="{size}" fill="{c}" font-family="monospace" text-anchor="middle" letter-spacing="1.2">{t}</text>'
    )


for a, b in [
    (413, 119),
    (256, 172),
    (309, 195),
    (567, 208),
    (568, 369),
    (590, 302),
    (439, 369),
    (291, 367),
    (127, 369),
    (59, 316),
    (392, 172),
    (523, 133),
    (14, 269),
    (415, 255),
    (499, 295),
]:
    label(a, b, str(int(depth[b + 150, a + 150] / 3 + 4)), "#a2d8de", 14)
# Compass rose
group("translate(146 100)")
circle(0, 0, 52, navy, "#49849a")
circle(0, 0, 41, "none", "#49849a")
for i in range(0, 360, 5):
    group(f"rotate({i})")
    line(0, -52, 0, -44 if i % 15 == 0 else -49, mint, 1)
    end()
for i in range(0, 360, 45):
    group(f"rotate({i})")
    w = 65 if i % 90 == 0 else 35
    path(f"M-8 0L0 -{w}L8 0Z", navy, mint, 1)
    path(f"M-8 0L0 -{w}V0Z", mint)
    end()
circle(0, 0, 5, navy, mint, 1.5)
label(0, -70, "N", mint, 14)
end()
path(
    "M565 425L471 322L436 194L348 143L317 95",
    "none",
    amber,
    2.8,
    'stroke-dasharray="10 6"',
)
for x1, y1 in [(471, 322), (436, 194), (348, 143)]:
    circle(x1, y1, 6, navy, amber, 3)
circle(317, 95, 20, "none", amber)
circle(317, 95, 11, navy, amber, 3)
circle(317, 95, 4, amber)
label(232, 229, "HARBOR", "#bcdbdf", 12)
group("translate(367 223)")
circle(0, 0, 4, white)
line(-7, 0, 7, 0, white, 1.6)
line(0, -7, 0, 7, white, 1.6)
end()
label(239, 29, "PROVINCETOWN", "#e8fcff", 17)
label(125, 220, "42°03′N", "#7dafbf", 12)
label(125, 238, "70°11′W", "#7dafbf", 12)
finish("soundings")
