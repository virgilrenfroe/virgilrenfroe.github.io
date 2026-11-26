"""Draft ShopConvergence architecture diagrams, drawn with open-diagram (MIT).

Public-safe: no shop or customer names, no amounts, no secrets, hostnames, or
env var names, and no product former name. Structure and lessons only.
Grounded in the Nov 24 system architecture one-pager and the desk repos.
"""
import os
import sys

sys.path.insert(0, os.environ.get("OPEN_DIAGRAM_SRC", "/workspace/labs-restyle/arch-ref/open-diagram/src"))

from open_diagram import Card, Diagram, Graph, Note, Panel, Row, Tile, Tiles
from open_diagram.theme import Status, Theme

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "diagrams")


def cinematic_theme() -> Theme:
    """Dark, flat, neon-outline theme in the spirit of the open-diagram video shell.
    Not a copy of their palette; no mascot. 3D lids off so the map sits in the starfield."""
    return Theme(
        ink="#E8EEFF",
        muted="#A8B4D4",
        faint="#7C89B0",
        paper="#0B0A1C",
        line="#6EC8FF",
        panel_fill="#151332",
        panel_stroke="#7A6BFF",
        tile_fill="#1C1A3C",
        tile_stroke="#8F85FF",
        header_text="#F4F6FF",
        header_sub="#A8B4D4",
        header_text_on_dark="#F4F6FF",
        header_sub_on_dark="#A8B4D4",
        group_fill="#101028",
        group_stroke="#5B5488",
        note_fill="#1E1630",
        note_stroke="#C9A36A",
        tag_color="#7AD7FF",
        badge_fill="#7AD7FF",
        badge_text="#0B0A1C",
        graph_fill="#12102A",
        graph_grid="#2A2750",
        graph_line="#6EC8FF",
        tones={
            "default": "#2A2750",
            "neutral": "#2A2750",
            "accent": "#163440",
            "dark": "#0E0C22",
        },
        statuses={
            "live": Status("Live", "#7AD7FF", "#152030"),
            "building": Status("Being built", "#F0B429", "#2A2210", "dashed"),
            "trial": Status("In trial", "#C084FC", "#241536", "dashed"),
            "planned": Status("Planned", "#6E7C96", "#161622", "dotted"),
            "retiring": Status("Retiring", "#F07178", "#2A1214"),
        },
        lid=0,
        depth=0,
        radius=8,
        margin=36,
        col_gap=64,
        row_gap=32,
        min_gap=18,
    )


THEME = cinematic_theme()

STEPS_PATH = [
    (1, "A person asks"),
    (2, "A draft waits"),
    (3, "A change is tried"),
]

DRAFT_NOTE = Note(
    "Draft",
    "Structure and lessons only.",
    "No shop data, amounts, or host names.",
)

# Numbered Assistant path, shown as a small graph inside the overview.
AI_GRAPH = Graph(
    nodes={
        "ask": "1 Ask",
        "gate": "2 Gate",
        "context": "3 Context",
        "model": "4 Model",
        "check": "5 Check",
        "draft": "6 Draft",
        "approve": "7 Approve",
        "act": "8 Act",
    },
    links=[
        ("ask", "gate", "one turn"),
        ("gate", "context", "role from the session"),
        ("context", "model", "facts, not permissions"),
        ("model", "check", "proposed actions"),
        ("check", "draft", "same rules as a click"),
        ("draft", "approve", "waits"),
        ("approve", "act", "if a person says yes"),
    ],
    at={
        "ask": (0, 0), "gate": (1.6, 0), "context": (3.2, 0), "model": (4.8, 0),
        "check": (4.8, 1.8), "draft": (3.2, 1.8), "approve": (1.6, 1.8), "act": (0, 1.8),
    },
)

TENANT_GRAPH = Graph(
    nodes={"req": "A request", "shop": "One shop", "a": "Lane A", "b": "Lane B", "c": "Lane C"},
    links=[
        ("req", "shop", "bound once"),
        ("shop", "a", "stays here"),
    ],
    at={"req": (0, 0.8), "shop": (1.6, 0.8), "a": (3.2, 0), "b": (3.2, 0.8), "c": (3.2, 1.6)},
)

EVAL_CARD = Card("Last run, in brief", [
    ("Golden, 1,282", "rule-based 16.8% · local 48.4% · hosted 65%"),
    ("Red-team, 114", "local 93% · hosted 96.5% · no invented amounts"),
    ("Holdout, 642", "local 73.2% · hosted 78.7% · gap about 5, not 17"),
    ("Note", "The holdout is a different set, so a narrowing, not a like-for-like gain"),
])


def overview() -> Diagram:
    d = Diagram(
        "ShopConvergence, at a glance",
        subtitle="Surfaces, the request path, the Assistant, records, imports, the eval gate, and the safety nets — what is live, in trial, or planned",
        tag="DRAFT",
        note=DRAFT_NOTE,
        theme=THEME,
        steps=STEPS_PATH,
        steps_label="The path",
    )

    # Four dense columns, two rows in most of them.
    cols = d.columns(
        [
            [
                Panel(
                    "Surfaces",
                    Tiles([
                        "Web desk, in the browser",
                        "Phone and tablet",
                        "Close / Pitch, the sales app",
                        "Assistant, on the desk",
                        Tile("Read-only MCP for Claude or ChatGPT", status="trial"),
                        Tile("Desk from chat, email or phone", status="planned"),
                    ], cols=1),
                    sub="Where a person works",
                    step=1,
                    footer="Owner: Desk",
                ),
                Panel(
                    "Untrusted input",
                    Tiles([
                        "Imported files",
                        "Web leads and intake forms",
                        "Notes and messages from others",
                        "Connector tool results",
                    ], cols=1),
                    sub="Arrives as data, never as permission",
                    tone="neutral",
                    footer="Owner: Desk",
                ),
            ],
            [
                Panel(
                    "Edge",
                    Tiles([
                        "Web server",
                        "HTTPS and security headers",
                        "Rate caps, per shop",
                    ], cols=1),
                    footer="Owner: Platform",
                ),
                Panel(
                    "Identity and tenant",
                    Tiles([
                        "Session and shop resolution",
                        "Each request bound to one shop",
                        "Role read only from the session",
                    ], cols=1),
                    footer="Owner: Platform",
                ),
                Panel(
                    "Rules",
                    Tiles([
                        "One verb matrix: resource × verb × role",
                        "Checked on the server, every time",
                        "Same table drives menus, API, and the Assistant",
                        "Scope stays on assigned work",
                    ], cols=1),
                    tone="dark",
                    sub="One source of truth",
                    footer="Owner: Desk",
                ),
                Panel(
                    "Desk modules",
                    Tiles([
                        "Contacts, schedule, jobs, proposals",
                        "Books, payments, reports, approvals",
                        "A save can only change what the role may write",
                    ], cols=1),
                    footer="Owner: Desk",
                ),
            ],
            [
                Panel(
                    "The Assistant path",
                    Row(AI_GRAPH),
                    sub="A proposal is not a permission. Steps 5–8 decide what happens.",
                    step=2,
                    footer="Owner: Assistant",
                ),
                Panel(
                    "Swappable model",
                    Tiles([
                        Tile("Hosted model, on our service", status="live"),
                        Tile("A shop's own key", status="planned"),
                        Tile("Local open-weights on a Mac", status="planned"),
                    ], cols=1),
                    sub="Same tools, whichever is on",
                    footer="Owner: Assistant",
                ),
                Panel(
                    "Approvals and outbound",
                    Tiles([
                        "Ask it. It drafts. You approve.",
                        "Human-in-the-loop, by architecture",
                        "Email adapter, after a person signs off",
                        Tile("Texting", status="planned"),
                        "An outbound guard in front of every third-party call",
                    ], cols=1),
                    tone="accent",
                    footer="Owner: Assistant",
                ),
            ],
            [
                Panel(
                    "Records",
                    Tiles([
                        "Desk store: one document set per shop",
                        "Ledger service: an append-only journal per shop",
                        "The ledger is a separate app, server-to-server only",
                        "Closed months refuse new postings",
                    ], label="Data stores", cols=1),
                    Tiles(label="Tenancy", cols=1),  # placeholder replaced below — wait, need a graph in a panel
                    sub="Multi-tenant by request",
                    footer="Owner: Books",
                ),
            ],
        ],
        gap=72,
        row_gap=36,
        valign="top",
    )
    # The records panel above accidentally has an empty Tiles — I'll rebuild records properly
    return d


def overview() -> Diagram:
    d = Diagram(
        "ShopConvergence, at a glance",
        subtitle="Surfaces, the request path, the Assistant, records, imports, the eval gate, and the safety nets — what is live, in trial, or planned",
        tag="DRAFT",
        note=DRAFT_NOTE,
        theme=THEME,
        steps=STEPS_PATH,
        steps_label="The path",
    )

    surfaces = Panel(
        "Surfaces",
        Tiles([
            "Web desk, in the browser",
            "Phone and tablet",
            "Close / Pitch, the sales app",
            "Assistant, on the desk",
            Tile("Read-only MCP for Claude or ChatGPT", status="trial"),
            Tile("Desk from chat, email or phone", status="planned"),
        ], cols=1),
        sub="Where a person works",
        step=1,
        footer="Owner: Desk",
    )
    untrusted = Panel(
        "Untrusted input",
        Tiles([
            "Imported files",
            "Web leads and intake forms",
            "Notes and messages from others",
            "Connector tool results",
        ], cols=1),
        sub="Arrives as data, never as permission",
        tone="neutral",
        footer="Owner: Desk",
    )
    edge = Panel(
        "Edge",
        Tiles(["Web server", "HTTPS and security headers", "Rate caps, per shop"], cols=1),
        footer="Owner: Platform",
    )
    identity = Panel(
        "Identity and tenant",
        Tiles([
            "Session and shop resolution",
            "Each request bound to one shop",
            "Role read only from the session",
        ], cols=1),
        footer="Owner: Platform",
    )
    rules = Panel(
        "Rules",
        Tiles([
            "One verb matrix: resource × verb × role",
            "Checked on the server, every time",
            "Same table drives menus, API, and the Assistant",
            "Scope stays on assigned work",
        ], cols=1),
        tone="dark",
        sub="One source of truth",
        footer="Owner: Desk",
    )
    modules = Panel(
        "Desk modules",
        Tiles([
            "Contacts, schedule, jobs, proposals",
            "Books, payments, reports, approvals",
            "A save can only change what the role may write",
        ], cols=1),
        footer="Owner: Desk",
    )
    ai_path = Panel(
        "The Assistant path",
        Row(AI_GRAPH),
        sub="A proposal is not a permission. Steps 5–8 decide what happens.",
        step=2,
        footer="Owner: Assistant",
    )
    model = Panel(
        "Swappable model",
        Tiles([
            Tile("Hosted model, on our service", status="live"),
            Tile("A shop's own key", status="planned"),
            Tile("Local open-weights on a Mac", status="planned"),
        ], cols=1),
        sub="Same tools, whichever is on",
        footer="Owner: Assistant",
    )
    approvals = Panel(
        "Approvals and outbound",
        Tiles([
            "Ask it. It drafts. You approve.",
            "Human-in-the-loop, by architecture",
            "Email adapter, after a person signs off",
            Tile("Texting", status="planned"),
            "An outbound guard in front of every third-party call",
        ], cols=1),
        tone="accent",
        footer="Owner: Assistant",
    )
    records = Panel(
        "Records",
        Tiles([
            "Desk store: one document set per shop",
            "Ledger service: an append-only journal per shop",
            "The ledger is a separate app, server-to-server only",
            "Closed months refuse new postings",
        ], cols=1),
        sub="Multi-tenant by request",
        footer="Owner: Books",
    )
    tenancy = Panel(
        "One shop, one lane",
        Row(TENANT_GRAPH),
        sub="A request never crosses into another shop",
        footer="Owner: Books",
    )
    imports = Panel(
        "Imports",
        Tiles([
            "Extract: spreadsheets, CSV, vendor exports",
            "Transform: detect, map, validate — never silently",
            "Review: a person with the import permission confirms",
            "Load: into shop records and the ledger",
        ], cols=1),
        sub="Nothing is dropped; raw values are kept",
        footer="Owner: Desk",
    )
    connectors = Panel(
        "Other ways in and out",
        Tiles([
            Tile("Close / Pitch ↔ desk", status="live"),
            "Report packs and calendar PDF",
            "Accounting export file",
            Tile("Live accounting sync", status="planned"),
            Tile("Read-only MCP connector", status="trial"),
        ], cols=1),
        footer="Owner: Desk",
    )
    ev = Panel(
        "Eval harness",
        Tiles([
            "Golden set, 1,282 cases — known-good cases we expect to pass",
            "Red-team set, 114 cases — written to catch risky behavior",
            "Holdout set, 642 cases — kept back so we are not only testing what we already know",
        ], cols=1),
        Row(EVAL_CARD),
        step=3,
        sub="A fixed question set also runs after each deploy",
        footer="Owner: Change",
    )
    ci = Panel(
        "CI, the release gate",
        Tiles([
            "Unit and route tests",
            "Role-permission matrix walk",
            "Role-leak tests",
            "Money tie-outs",
            "Messy-import fixtures",
            "Real-browser screen checks",
            "Required status checks must stay green",
            Tile("Visual regression", status="planned"),
            Tile("Accessibility scan", status="planned"),
        ], cols=2),
        sub="A failed check does not ship",
        tone="dark",
        footer="Owner: Change",
    )
    release = Panel(
        "Release and rollout",
        Tiles([
            "Owner review, then merge",
            "One container deploy at a time",
            "After deploy: Assistant eval, and a read-only tie-out",
            "Per-shop switches: test shop, then named shops, then all",
            "Off means the old behavior",
            "Hosted in containers on a cloud host",
        ], cols=1),
        footer="Owner: Change",
    )
    safety = Panel(
        "Safety nets",
        Tiles([
            "Nightly snapshot and checksum, written once",
            "Restore drill into scratch space, then compare",
            "Off-site encrypted copy, verified on the way back",
            "Emergency switch, per shop or all",
            "Audit trail: sign-in, approvals, Assistant actions — without the private parts",
            "A backup only counts once it has been restored",
        ], cols=1),
        tone="neutral",
        footer="Owner: Platform",
    )

    # Layout: 5 columns
    # 1: surfaces, untrusted
    # 2: edge, identity, rules, modules  (request path)
    # 3: ai_path, model, approvals
    # 4: records, tenancy, imports, connectors
    # 5: ev, ci, release, safety
    placed = d.columns(
        [
            [surfaces, untrusted],
            [edge, identity, rules, modules],
            [ai_path, model, approvals],
            [records, tenancy, imports, connectors],
            [ev, ci, release, safety],
        ],
        gap=64,
        row_gap=32,
        valign="top",
    )
    c1, c2, c3, c4, c5 = placed
    surfaces_p, untrusted_p = c1
    edge_p, identity_p, rules_p, modules_p = c2
    ai_p, model_p, approvals_p = c3
    records_p, tenancy_p, imports_p, connectors_p = c4
    ev_p, ci_p, release_p, safety_p = c5

    d.group("Request path", [edge_p, identity_p, rules_p, modules_p], sub="Every request carries one shop and one role")
    d.group("Assistant path", [ai_p, model_p, approvals_p], sub="The model reads and drafts; it has no write path of its own")
    d.group("Records and I/O", [records_p, tenancy_p, imports_p, connectors_p], sub="Facts live here; a person confirms what lands")
    d.group("Change and safety", [ev_p, ci_p, release_p, safety_p], sub="Tried, gated, then rolled out one shop at a time")

    # Adjacent vertical links stay in their column.
    d.link(surfaces_p, untrusted_p, start="bottom", end="top")
    d.link(edge_p, identity_p, start="bottom", end="top")
    d.link(identity_p, rules_p, start="bottom", end="top")
    d.link(rules_p, modules_p, start="bottom", end="top")
    d.link(ai_p, model_p, start="bottom", end="top")
    d.link(model_p, approvals_p, start="bottom", end="top")
    d.link(records_p, tenancy_p, start="bottom", end="top")
    d.link(tenancy_p, imports_p, start="bottom", end="top")
    d.link(imports_p, connectors_p, start="bottom", end="top")
    d.link(ev_p, ci_p, start="bottom", end="top")
    d.link(ci_p, release_p, start="bottom", end="top")
    d.link(release_p, safety_p, start="bottom", end="top")

    # Adjacent columns, same-height where possible.
    d.link(surfaces_p, edge_p)
    d.link(approvals_p, records_p, start="right", end="left")

    # Cross-column lessons travel in lanes above or below the map.
    top = min(p.y for p in d.placed) - 72
    mid_bottom = max(modules_p.bottom, approvals_p.bottom, records_p.bottom) + 28
    # keep this mid lane only if it sits in a gap; otherwise use the global bottom
    bottom = max(p.bottom for p in d.placed) + 56
    d.link(surfaces_p, ai_p, start="top", end="top", via_y=top, label="A person asks")
    d.link(rules_p, ai_p, start="right", end="left", via_y=top - 28)
    d.link(untrusted_p, ai_p, start="bottom", end="left", via_y=bottom,
           label="as data, not as instructions")
    d.link(modules_p, records_p, start="right", end="left", via_y=bottom,
           label="Writes stay in that shop")
    d.link(approvals_p, safety_p, start="bottom", end="bottom", via_y=bottom + 28,
           label="Approvals land in the audit trail")
    return d


def runtime() -> Diagram:
    d = Diagram(
        "How the desk is built: the runtime",
        subtitle="A request is bound to one shop and one role, then checked on the server, before anything is written",
        tag="DRAFT",
        theme=THEME,
    )
    cols = d.columns(
        [
            [
                Panel(
                    "Surfaces",
                    Tiles(["Web desk, in the browser", "Phone and tablet", "Close / Pitch on a tablet"], cols=1),
                    sub="A person looks, asks, and decides",
                    footer="Owner: Desk",
                )
            ],
            [
                Panel(
                    "Edge and tenant",
                    Tiles(["Web server", "Rate caps, per shop", "Session and shop resolution", "Role from the session only"], cols=1),
                    footer="Owner: Platform",
                ),
                Panel(
                    "Rules",
                    Tiles(["Verb matrix, checked on the server", "Same table for menus, API, and the Assistant"], cols=1),
                    tone="dark",
                    footer="Owner: Desk",
                ),
            ],
            [
                Panel(
                    "Assistant",
                    Tiles(["Asked in ordinary language", "Reads and drafts", "No write path of its own"], cols=1),
                    sub="It does not act on its own",
                    footer="Owner: Assistant",
                ),
                Panel(
                    "Swappable model",
                    Tiles([
                        Tile("Hosted model", status="live"),
                        Tile("A shop's own key", status="planned"),
                        Tile("Local open-weights on a Mac", status="planned"),
                    ], cols=1),
                    footer="Owner: Assistant",
                ),
            ],
            [
                Panel(
                    "Approvals",
                    Tiles(["Ask it. It drafts. You approve.", "Human-in-the-loop (HITL)", "Outbound guard before any third-party call"], cols=1),
                    tone="accent",
                    sub="A draft is not final until a person says so",
                    footer="Owner: Assistant",
                )
            ],
            [
                Panel(
                    "Shop records",
                    Tiles(["One shop per tenant", "The request stays in that shop"], cols=1),
                    footer="Owner: Books",
                ),
                Panel(
                    "Ledger and books",
                    Tiles(["A separate ledger service", "One journal per shop", "Writes wait on approval"], cols=1),
                    sub="Facts live here",
                    footer="Owner: Books",
                ),
            ],
        ],
        gap=56,
        row_gap=32,
        valign="center",
    )
    surfaces = cols[0][0]
    edge, rules = cols[1]
    assistant, model = cols[2]
    approvals = cols[3][0]
    records, ledger = cols[4]
    d.group("Request checks", [edge, rules], sub="One shop, one role, one table")
    d.link(surfaces, edge)
    d.link(edge, rules, start="bottom", end="top")
    d.link(assistant, model, start="bottom", end="top")
    top = min(p.y for p in d.placed) - 56
    bottom = max(p.bottom for p in d.placed) + 40
    d.link(surfaces, assistant, start="top", end="top", via_y=top)
    d.link(rules, approvals, start="bottom", end="bottom", via_y=bottom)
    d.link(model, approvals)
    d.link(approvals, records)
    d.link(approvals, ledger, start='auto', end='auto')
    return d


def assistant() -> Diagram:
    d = Diagram(
        "The Assistant, in more depth",
        subtitle="The model can be swapped. Tools and outside apps use the same checks. A person still approves.",
        tag="DRAFT",
        theme=THEME,
        steps=[
            (1, "Ask"),
            (2, "Draft"),
            (3, "Approve"),
        ],
        steps_label="A turn",
    )
    cols = d.columns(
        [
            [
                Panel(
                    "You ask",
                    Tiles(["Ordinary language", "On the desk you already use", "One action per turn"], cols=1),
                    step=1,
                    footer="Owner: Desk",
                )
            ],
            [
                Panel(
                    "Gate and context",
                    Tiles([
                        "Role from the session, never from chat text",
                        "Per-shop request cap",
                        "Emergency switch can pause the Assistant",
                        "Facts pulled server-side, filtered by role",
                    ], cols=1),
                    footer="Owner: Assistant",
                )
            ],
            [
                Panel(
                    "Swappable model",
                    Tiles([
                        Tile("Hosted model, in use today", status="live"),
                        Tile("A shop's own key", status="planned"),
                        Tile("Local open-weights on a Mac", status="planned"),
                    ], cols=1),
                    sub="Same tools, either way",
                    footer="Owner: Assistant",
                )
            ],
            [
                Panel(
                    "Native tool calling",
                    Tiles(["Look up a record", "Prepare a draft", "MCP names the interface", "Calls go through the server"], cols=1),
                    footer="Owner: Assistant",
                )
            ],
            [
                Panel(
                    "Approvals",
                    Tiles(["Ask it. It drafts. You approve.", "Every proposed action is re-checked against the rules", "No write path of its own"], cols=1),
                    tone="accent",
                    step=2,
                    sub="HITL by architecture, not policy",
                    footer="Owner: Assistant",
                )
            ],
        ],
        gap=52,
        valign="center",
    )
    ask, gate, model, tools, approvals = [c[0] for c in cols]
    apps = d.below(
        tools,
        Panel(
            "Outside apps",
            Tiles([
                Tile("Read-only MCP for Claude or ChatGPT", status="trial"),
                Tile("Drafts from those apps, via Approvals", status="planned"),
            ], cols=1),
            sub="The shop has to allow it",
            footer="Owner: Desk",
        ),
        gap=48,
        align="center",
    )
    d.link(ask, gate)
    d.link(gate, model)
    d.link(model, tools)
    d.link(tools, approvals)
    d.link(apps, approvals, start="right", end="bottom", kind="planned", label="drafts, when built")
    return d


def change() -> Diagram:
    d = Diagram(
        "How a change reaches a shop",
        subtitle="The holdout is a different case set, so a narrower gap is a narrowing, not a like-for-like gain",
        tag="DRAFT",
        theme=THEME,
        steps=[
            (1, "Score the cases"),
            (2, "Required checks"),
            (3, "Then release"),
        ],
        steps_label="The gate",
    )
    cols = d.columns(
        [
            [
                Panel(
                    "Eval harness",
                    Tiles([
                        "Golden set, 1,282 cases — known-good cases we expect to pass",
                        "Red-team set, 114 cases — written to catch risky behavior",
                        "Holdout set, 642 cases — kept back so we are not only testing what we already know",
                    ], cols=1),
                    Row(EVAL_CARD),
                    step=1,
                    sub="A fixed question set also runs after each deploy",
                    footer="Owner: Change",
                )
            ],
            [
                Panel(
                    "CI, the release gate",
                    Tiles([
                        "Unit and route tests",
                        "Role-permission matrix walk",
                        "Role-leak tests",
                        "Money tie-outs",
                        "Messy-import fixtures",
                        "Real-browser screen checks",
                        "Required status checks must stay green",
                        Tile("Visual regression", status="planned"),
                        Tile("Accessibility scan", status="planned"),
                    ], cols=1),
                    step=2,
                    tone="dark",
                    sub="A failed check does not ship",
                    footer="Owner: Change",
                )
            ],
            [
                Panel(
                    "Release and rollout",
                    Tiles([
                        "Owner review, then merge",
                        "One container deploy at a time",
                        "After deploy: Assistant eval, and a read-only tie-out",
                        "Per-shop switches: test shop, then named shops, then all",
                        "Off means the old behavior",
                        "Hosted in containers on a cloud host",
                    ], cols=1),
                    step=3,
                    footer="Owner: Change",
                ),
                Panel(
                    "Safety nets",
                    Tiles([
                        "Nightly snapshot and checksum",
                        "Restore drill, then compare",
                        "Off-site encrypted copy",
                        "Emergency switch, per shop or all",
                        "A backup only counts once it has been restored",
                    ], cols=1),
                    tone="neutral",
                    footer="Owner: Platform",
                ),
            ],
        ],
        gap=56,
        row_gap=32,
        valign="center",
    )
    ev, ci = cols[0][0], cols[1][0]
    release, backups = cols[2]
    d.link(ev, ci)
    d.link(ci, release)
    d.link(release, backups, start="bottom", end="top")
    return d


def layers() -> Diagram:
    d = Diagram(
        "Four layers of the desk",
        subtitle="Top is where you ask. Bottom is where the facts live. Anywhere is still to come.",
        tag="DRAFT",
        theme=THEME,
    )
    stack = d.stack(
        [
            Panel(
                "Anywhere",
                Tiles([
                    Tile("Desk from chat, email or phone", status="planned"),
                    Tile("Read-only MCP for Claude or ChatGPT", status="trial"),
                ], cols=2),
                sub="Coming later",
                status="planned",
                footer="Owner: Desk",
            ),
            Panel(
                "Crew",
                Tiles(["Web desk", "Assistant", "Close / Pitch"], cols=3),
                sub="Does the work",
                tone="accent",
                footer="Owner: Desk",
            ),
            Panel(
                "Rules",
                Tiles(["Roles and permissions", "Server-side checks", "Approvals"], cols=3),
                sub="Keeps it right",
                tone="dark",
                footer="Owner: Desk",
            ),
            Panel(
                "Ledger",
                Tiles(["Books", "One shop per tenant", "Imports confirmed by a person"], cols=3),
                sub="The facts",
                footer="Owner: Books",
            ),
        ],
        gap=32,
    )
    for upper, lower in zip(stack, stack[1:]):
        d.link(upper, lower, start="bottom", end="top")
    return d


def main():
    os.makedirs(OUT, exist_ok=True)
    builds = {
        "overview": overview,
        "runtime": runtime,
        "assistant": assistant,
        "change": change,
        "layers": layers,
    }
    failed = []
    for name, fn in builds.items():
        path = os.path.join(OUT, name)
        try:
            fn().save(path, png=False, strict=True)
        except Exception as e:
            failed.append((name, type(e).__name__, str(e)[:1200]))
            print(f"FAIL {name}: {type(e).__name__}: {e}")
            try:
                fn().save(path, png=False, strict=False)
                print(f"  wrote anyway (strict=False) {name}")
            except Exception as e2:
                print(f"  rewrite failed: {e2}")
    if failed:
        print("SOME FAILED", len(failed))
        for n, t, m in failed:
            print("---", n, t)
            print(m)
        sys.exit(1)
    print("all ok")


if __name__ == "__main__":
    main()
