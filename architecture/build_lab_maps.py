"""Systems maps of the six See the Systems labs, drawn with open-diagram (MIT,
https://github.com/lukendeasy/open-diagram). Public-safe: structure only.
Based on origin/main of each lab repo as fetched 27 Nov 2026 (ET):
  how-atoms-work 0738948, physics-lab 953ed0f, light-lab 7dbc20f,
  how-machines-work 64c8e64, soft-matter-lab 8047975, seen-geometry e3d522a.
Do not invent sources, build steps, or checks that are not in those trees.
"""
import os
import sys

sys.path.insert(0, os.environ.get("OPEN_DIAGRAM_SRC", "/workspace/labs-restyle/arch-ref/open-diagram/src"))
from open_diagram import Diagram, Note, Panel, Tiles

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "diagrams")


def atoms() -> Diagram:
    d = Diagram(
        "How Atoms Work, under the hood",
        subtitle="Cited sources become checked data. Checked data drives every 3D lesson. Nothing is typed in by hand.",
        note=Note("Static by design", "No backend. Every number on screen", "traces back to a cited source."),
        steps=[(1, "Cite the source"), (2, "Build and check"), (3, "Teach in 3D")],
        steps_label="The path",
    )
    cols = d.columns(
        [
            [
                Panel("Sources", Tiles([
                    "IUPAC atomic weights",
                    "PubChem 3D conformers",
                    "NIST CCCBDB bond data",
                    "PDB ligand dictionary",
                    "Pauling electronegativity",
                    "Shannon radii · halite cell",
                    "USGS · RSC · Los Alamos",
                ], cols=1), sub="Cited, never typed", step=1),
            ],
            [
                Panel("Build scripts", Tiles([
                    "SDF → geometry modules",
                    "--check fails if stale",
                ], cols=1), sub="Coordinates copied, not drawn", step=2),
                Panel("Data modules", Tiles([
                    "118 elements: Z, mass, n",
                    "118 real-world notes",
                    "115 molecule cards · 10 groups",
                    "Ball-and-stick coordinates",
                ], cols=1), sub="Plain JS, imported by pages"),
            ],
            [
                Panel("Checks", Tiles([
                    "Formula = atom count",
                    "Every atom's valence is full",
                    "Bonds within 0.03–0.04 Å",
                    "Salt cell: 14 Na⁺ + 13 Cl⁻",
                    "Controlled molecules: card only",
                    "In-page asserts on copy",
                ], cols=1), sub="Run before anything ships", step=2, tone="dark"),
            ],
            [
                Panel("Lessons", Tiles([
                    "Periodic table · 118 atoms",
                    "Atom → Nucleus → Quark",
                    "Standard Model atlas room",
                    "How atoms bond",
                    "How molecules shape",
                    "115 molecules gallery",
                    "Ethanol room",
                    "Acids and bases",
                ], cols=1), sub="What a student touches", step=3, tone="accent"),
            ],
            [
                Panel("Rules in the page", Tiles([
                    "p = Z · e = Z",
                    "n = round(mass) − Z",
                    "Madelung fill → 1s² 2s² 2p²",
                    "uud = +1 · udd = 0",
                ], cols=1), sub="Chemistry as code"),
                Panel("Runtime", Tiles([
                    "three.js r170, vendored",
                    "Bloom on desktop only",
                    "Reduced motion → still pose",
                    "Static pages, no backend",
                ], cols=1), sub="Fast on a phone", tone="neutral"),
            ],
        ],
        gap=54, row_gap=30, valign="center",
    )
    src = cols[0][0]; build_, data = cols[1]; checks = cols[2][0]; lessons = cols[3][0]; rules, runtime = cols[4]
    d.link(src, build_)
    d.link(build_, data, start="bottom", end="top")
    d.link(data, checks)
    d.link(checks, lessons)
    d.link(lessons, rules)
    d.link(rules, runtime, start="bottom", end="top")
    return d


def physics() -> Diagram:
    d = Diagram(
        "Physics Lab, under the hood",
        subtitle="Each exhibit is its own page, with live meters and a notes file beside it. The laws are computed in the page.",
        note=Note("Static by design", "No backend. No separate source", "or check pipeline."),
        steps=[(1, "Write the law"), (2, "Teach in 3D")],
        steps_label="The path",
    )
    cols = d.columns(
        [
            [
                Panel("Lesson notes", Tiles([
                    "One NOTES.md per exhibit",
                    "Checked numbers in the notes",
                    "?embed · ?still · ?nolesson",
                ], cols=1), sub="The model, written down", step=1),
            ],
            [
                Panel("Laws in the page", Tiles([
                    "F = −kx − cv",
                    "a = ΣF / m",
                    "W = F·d · ΔKE = W_net",
                    "p = mv",
                    "v = fλ = √(T/μ)",
                    "F = k|qA qB|/r²",
                    "V = I R",
                    "emf = −N ΔΦ/Δt",
                    "1/f = 1/d_o + 1/d_i",
                ], cols=1), sub="Computed from the live controls", step=1),
            ],
            [
                Panel("Exhibits", Tiles([
                    "Hooke's law & orbits",
                    "Newton's laws",
                    "Work & energy",
                    "Momentum & collisions",
                    "Circular motion",
                    "Waves on a string",
                    "Electrostatics",
                    "DC circuits",
                    "Magnetism",
                    "Geometric optics",
                ], cols=1), sub="Ten pages a student opens", step=2, tone="accent"),
            ],
            [
                Panel("Runtime", Tiles([
                    "three.js r170, vendored",
                    "Bloom only on Hooke's page, desktop",
                    "Reduced motion holds a frame",
                    "Static pages, no backend",
                ], cols=1), sub="Fast on a phone", tone="neutral"),
            ],
        ],
        gap=54, row_gap=30, valign="center",
    )
    notes, laws, exhibits, runtime = cols[0][0], cols[1][0], cols[2][0], cols[3][0]
    d.link(notes, laws)
    d.link(laws, exhibits)
    d.link(exhibits, runtime)
    return d


def light() -> Diagram:
    d = Diagram(
        "Light Lab, under the hood",
        subtitle="Eleven lessons share one night stage and one lesson frame. Each lesson has its own page. The formulas are computed in the page.",
        note=Note("Static by design", "No backend. No separate source", "or check pipeline."),
        steps=[(1, "Share the frame"), (2, "Teach in 3D")],
        steps_label="The path",
    )
    cols = d.columns(
        [
            [
                Panel("Shared page code", Tiles([
                    "frame.js: still, embed, safe",
                    "lab.css, one lesson frame",
                ], cols=1), sub="Every lesson loads these", step=1),
            ],
            [
                Panel("Laws in the page", Tiles([
                    "I = I₀ cos² θ",
                    "y ≈ λ L / d",
                    "Rayleigh ~ 1/λ⁴",
                    "Angle in = angle out",
                    "Glare near Brewster's angle",
                    "Umbra and penumbra",
                ], cols=1), sub="Computed from the live controls", step=2),
            ],
            [
                Panel("Lessons", Tiles([
                    "Aperture",
                    "Lenses",
                    "Prism",
                    "Thin film",
                    "Polarization",
                    "Double slit",
                    "Mirrors",
                    "Scattering",
                    "Color",
                    "Absorption",
                    "Shadows",
                ], cols=1), sub="What a student touches", step=2, tone="accent"),
            ],
            [
                Panel("Runtime", Tiles([
                    "three.js r170, from jsDelivr",
                    "No vendor tree in the repo",
                    "?still · ?embed · ?safe",
                    "Reduced motion holds the scene",
                    "Static pages, no backend",
                ], cols=1), sub="Fast on a phone", tone="neutral"),
            ],
        ],
        gap=54, row_gap=30, valign="center",
    )
    shared, laws, lessons, runtime = cols[0][0], cols[1][0], cols[2][0], cols[3][0]
    d.link(shared, laws)
    d.link(laws, lessons)
    d.link(lessons, runtime)
    return d


def machines() -> Diagram:
    d = Diagram(
        "How Machines Work, under the hood",
        subtitle="Six shop lessons. The models are kinematic and ideal: no friction is simulated.",
        note=Note("Static by design", "No backend. No separate source", "or check pipeline."),
        steps=[(1, "Share the kinematics"), (2, "Teach in 3D")],
        steps_label="The path",
    )
    cols = d.columns(
        [
            [
                Panel("Shared modules", Tiles([
                    "gears.js",
                    "linkage.js",
                    "levers.js",
                    "pulleys.js",
                    "axle.js",
                    "plane.js",
                ], cols=1), sub="One module per machine", step=1),
            ],
            [
                Panel("Ideal rules", Tiles([
                    "MA = N driven / N driver",
                    "MA = effort arm / load arm",
                    "MA = rope parts on the load",
                    "MA = R wheel / R axle",
                    "MA = length / height = 1/sin θ",
                    "The load stays 10 lb",
                ], cols=1), sub="Ideal mechanical advantage", step=1),
            ],
            [
                Panel("Lessons", Tiles([
                    "Gear train",
                    "Four-bar linkage",
                    "Levers, classes 1–3",
                    "Pulley / block-and-tackle",
                    "Wheel and axle",
                    "Inclined plane",
                ], cols=1), sub="What a student touches", step=2, tone="accent"),
            ],
            [
                Panel("Runtime", Tiles([
                    "three.js r170, from jsDelivr",
                    "One WebGL context per page",
                    "Bloom off",
                    "Lost context is rebuilt",
                    "Hidden tab pauses motion",
                    "Reduced motion holds still",
                    "Static pages, no backend",
                ], cols=1), sub="Fast on a phone", tone="neutral"),
            ],
        ],
        gap=54, row_gap=30, valign="center",
    )
    shared, rules, lessons, runtime = cols[0][0], cols[1][0], cols[2][0], cols[3][0]
    d.link(shared, rules)
    d.link(rules, lessons)
    d.link(lessons, runtime)
    return d


def soft() -> Diagram:
    d = Diagram(
        "Soft Matter Lab, under the hood",
        subtitle="One page, thirteen specimens, one shared WebGL context. There is no separate data or check pipeline.",
        note=Note("Static by design", "No backend. A student-started poke", "or drop still runs when the rest is still."),
        steps=[(1, "Build the specimens"), (2, "Teach in 3D")],
        steps_label="The path",
    )
    cols = d.columns(
        [
            [
                Panel("The page", Tiles([
                    "index.html",
                    "main.js — every specimen",
                ], cols=1), sub="One file holds the exhibit", step=1),
            ],
            [
                Panel("Ideas in the page", Tiles([
                    "Density decides float or sink",
                    "A soft body keeps its volume",
                    "A narrower tube climbs higher",
                    "A thicker liquid resists the fall",
                    "A deeper panel takes a harder push",
                ], cols=1), sub="Shown, not imported from a table", step=1),
            ],
            [
                Panel("Specimens", Tiles([
                    "Wave basin",
                    "Cloth",
                    "Flow",
                    "Centerpiece",
                    "Surface tension",
                    "Soft body",
                    "Particle medium",
                    "Buoyancy",
                    "Viscosity",
                    "Capillary action",
                    "Diffusion",
                    "Non-Newtonian",
                    "Pressure with depth",
                ], cols=1), sub="What a student touches", step=2, tone="accent"),
            ],
            [
                Panel("Runtime", Tiles([
                    "three.js r170, from jsDelivr",
                    "One WebGL context",
                    "Scissor and viewport",
                    "?embed · ?still",
                    "Reduced motion holds rest poses",
                    "Static pages, no backend",
                ], cols=1), sub="Fast on a phone", tone="neutral"),
            ],
        ],
        gap=54, row_gap=30, valign="center",
    )
    page, ideas, specimens, runtime = cols[0][0], cols[1][0], cols[2][0], cols[3][0]
    d.link(page, ideas)
    d.link(ideas, specimens)
    d.link(specimens, runtime)
    return d


def geometry() -> Diagram:
    d = Diagram(
        "Linear Algebra for Graphics, under the hood",
        subtitle="Each lesson is one HTML file. The picture changes when the numbers change.",
        note=Note("Static by design", "No backend. three.js is loaded from a", "CDN, not copied into the repo."),
        steps=[(1, "Write the idea"), (2, "Teach in 3D")],
        steps_label="The path",
    )
    cols = d.columns(
        [
            [
                Panel("Shared look", Tiles([
                    "assets/studio.css",
                    "A drafting-plate page",
                ], cols=1), sub="Graph paper, ink, one red measure", step=1),
            ],
            [
                Panel("Ideas in the page", Tiles([
                    "w = 1 moves; w = 0 does not",
                    "Shear keeps area 1",
                    "Area of the image is |det|",
                    "det = 0 has no inverse",
                    "Two folds make a turn",
                ], cols=1), sub="Read from the live matrix", step=1),
            ],
            [
                Panel("Lessons", Tiles([
                    "Instanced field",
                    "Morph targets",
                    "Order of transforms",
                    "Point vs direction",
                    "Shear",
                    "Determinant and reflection",
                    "Fold",
                    "Rotation",
                    "Projection",
                    "Perspective",
                    "Inverse",
                    "Eigenvectors",
                ], cols=1), sub="What a student touches", step=2, tone="accent"),
            ],
            [
                Panel("Runtime", Tiles([
                    "three.js r170, from unpkg",
                    "One renderer per demo",
                    "Pixel ratio capped at 2",
                    "Fewer instances on a phone",
                    "Reduced motion stops auto-play",
                    "A failed load is named, not blank",
                    "Static pages, no backend",
                ], cols=1), sub="Fast on a phone", tone="neutral"),
            ],
        ],
        gap=54, row_gap=30, valign="center",
    )
    look, ideas, lessons, runtime = cols[0][0], cols[1][0], cols[2][0], cols[3][0]
    d.link(look, ideas)
    d.link(ideas, lessons)
    d.link(lessons, runtime)
    return d


MAPS = [
    ("atoms", atoms),
    ("physics", physics),
    ("light", light),
    ("machines", machines),
    ("soft", soft),
    ("geometry", geometry),
]


if __name__ == "__main__":
    for name, fn in MAPS:
        path = os.path.join(OUT, f"lab-{name}")
        fn().save(path, png=True, scale=2.0, strict=True)
        print("wrote", path + ".svg")
