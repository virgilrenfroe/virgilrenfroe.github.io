"""Draft ShopConvergence architecture diagrams, drawn with open-diagram (MIT).

Public-safe: no shop or customer names, no amounts, no secrets, hostnames, or
env var names, and no product former name. Structure and lessons only.
"""
import os
import sys

sys.path.insert(0, os.environ.get("OPEN_DIAGRAM_SRC", "/workspace/labs-restyle/arch-ref/open-diagram/src"))

from open_diagram import Diagram, Note, Panel, Tile, Tiles

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "diagrams")


def overview() -> Diagram:
    d = Diagram(
        "ShopConvergence, at a glance",
        subtitle="What a person uses, what stands between a draft and a write, and how a change is tried before it ships",
        tag="DRAFT",
        note=Note(
            "Draft",
            "Structure and lessons only.",
            "No shop data, amounts, or host names.",
        ),
        steps=[
            (1, "A person asks"),
            (2, "A draft waits"),
            (3, "A change is tried"),
        ],
        steps_label="The path",
    )
    (surfaces,), (intel,), (checks,), (records,), (change,) = d.columns(
        [
            [
                Panel(
                    "Surfaces",
                    Tiles(["Web desk", "Close / Pitch", "Assistant"], cols=1),
                    sub="Where work happens",
                    step=1,
                )
            ],
            [
                Panel(
                    "The Assistant",
                    Tiles(
                        [
                            Tile("Hosted model", status="live") if False else "Hosted model",
                            Tile("Local open-weights on a Mac", status="planned"),
                            "Native tool calling",
                            Tile("MCP for Claude or ChatGPT", status="trial"),
                        ],
                        cols=1,
                    ),
                    sub="Swappable model, same desk",
                )
            ],
            [
                Panel(
                    "Checks",
                    Tiles(
                        [
                            "Server-side roles and permissions",
                            "Approvals: a person signs off",
                            "Ask it. It drafts. You approve.",
                        ],
                        cols=1,
                    ),
                    sub="Human-in-the-loop, by design",
                    step=2,
                    tone="accent",
                )
            ],
            [
                Panel(
                    "Records",
                    Tiles(
                        [
                            "One shop per tenant",
                            "Ledger and books",
                            "Imports, confirmed by a person",
                        ],
                        cols=1,
                    ),
                    sub="Multi-tenant by request",
                )
            ],
            [
                Panel(
                    "How a change is tried",
                    Tiles(
                        [
                            "Eval harness",
                            "Golden, 1,282 cases",
                            "Red-team, 114 cases",
                            "Holdout, 642 cases",
                            "CI, required status checks",
                            "Backups, then a restore drill",
                            "Hosted on Railway",
                        ],
                        cols=1,
                    ),
                    sub="A failed check does not ship",
                    step=3,
                    tone="neutral",
                )
            ],
        ],
        gap=56,
        valign="center",
    )
    d.link(surfaces, intel)
    d.link(intel, checks)
    d.link(checks, records)
    d.link(change, records, start="bottom", end="bottom", via_y=max(p.bottom for p in d.placed) + 40,
           kind="planned", label="Only after the required checks pass")
    return d


def runtime() -> Diagram:
    d = Diagram(
        "How the desk is built: the runtime",
        subtitle="A request is bound to one shop and one role, then checked on the server, before anything is written",
        tag="DRAFT",
    )
    (desk,), (assistant,), (model_tools,), (rules,), (stores,) = d.columns(
        [
            [
                Panel(
                    "Web desk",
                    Tiles(["Browser", "Close / Pitch on a tablet"], cols=1),
                    sub="A person looks, asks, and decides",
                )
            ],
            [
                Panel(
                    "Assistant",
                    Tiles(["Asked in ordinary language", "Reads and drafts", "No write path of its own"], cols=1),
                    sub="It does not act on its own",
                )
            ],
            [
                Panel(
                    "Swappable model",
                    Tiles([
                        "Hosted model",
                        Tile("Local open-weights on a Mac", status="planned"),
                    ], cols=1),
                    sub="The desk does not care which one is on",
                ),
                Panel(
                    "Native tool calling",
                    Tiles([
                        "Tools go through the server",
                        "MCP, a standard interface",
                    ], cols=1),
                    sub="Not a private back door",
                ),
            ],
            [
                Panel(
                    "Server-side checks",
                    Tiles([
                        "Role, from the session",
                        "Permission check on the server",
                        "Same rules as a click on the desk",
                    ], cols=1),
                    tone="dark",
                ),
                Panel(
                    "Approvals",
                    Tiles([
                        "Ask it. It drafts. You approve.",
                        "Human-in-the-loop (HITL)",
                    ], cols=1),
                    tone="accent",
                    sub="A draft is not final until a person says so",
                ),
            ],
            [
                Panel(
                    "Shop records",
                    Tiles(["One shop per tenant", "The request stays in that shop"], cols=1),
                    sub="Multi-tenant data",
                ),
                Panel(
                    "Ledger and books",
                    Tiles(["A separate books path", "Writes wait on approval"], cols=1),
                    sub="Facts live here",
                ),
            ],
        ],
        gap=64,
        row_gap=36,
        valign="center",
    )
    # unpack might have failed shape - columns returns list of lists
    return d


def _runtime() -> Diagram:
    d = Diagram(
        "How the desk is built: the runtime",
        subtitle="A request is bound to one shop and one role, then checked on the server, before anything is written",
        tag="DRAFT",
    )
    cols = d.columns(
        [
            [
                Panel(
                    "Web desk",
                    Tiles(["Browser", "Close / Pitch on a tablet"], cols=1),
                    sub="A person looks, asks, and decides",
                )
            ],
            [
                Panel(
                    "Assistant",
                    Tiles(["Asked in ordinary language", "Reads and drafts", "No write path of its own"], cols=1),
                    sub="It does not act on its own",
                )
            ],
            [
                Panel(
                    "Swappable model",
                    Tiles(["Hosted model", Tile("Local open-weights on a Mac", status="planned")], cols=1),
                    sub="The desk does not care which one is on",
                ),
                Panel(
                    "Native tool calling",
                    Tiles(["Tools go through the server", "MCP, a standard interface"], cols=1),
                    sub="Not a private back door",
                ),
            ],
            [
                Panel(
                    "Server-side checks",
                    Tiles(["Role, from the session", "Permission check on the server", "Same rules as a click"], cols=1),
                    tone="dark",
                ),
                Panel(
                    "Approvals",
                    Tiles(["Ask it. It drafts. You approve.", "Human-in-the-loop (HITL)"], cols=1),
                    tone="accent",
                    sub="A draft is not final until a person says so",
                ),
            ],
            [
                Panel(
                    "Shop records",
                    Tiles(["One shop per tenant", "The request stays in that shop"], cols=1),
                    sub="Multi-tenant data",
                ),
                Panel(
                    "Ledger and books",
                    Tiles(["A separate books path", "Writes wait on approval"], cols=1),
                    sub="Facts live here",
                ),
            ],
        ],
        gap=56,
        row_gap=32,
        valign="center",
    )
    desk = cols[0][0]
    assistant = cols[1][0]
    model, tools = cols[2]
    rules, approvals = cols[3]
    records, ledger = cols[4]
    d.link(desk, assistant)
    d.link(assistant, model)
    d.link(assistant, tools)
    d.link(model, rules)
    d.link(tools, rules)
    d.link(rules, approvals, start='bottom', end='top')
    d.link(approvals, records)
    d.link(approvals, ledger)
    return d


def assistant() -> Diagram:
    d = Diagram(
        "The Assistant, in more depth",
        subtitle="The model can be swapped. Tools and outside apps use the same checks. A person still approves.",
        tag="DRAFT",
    )
    cols = d.columns(
        [
            [
                Panel(
                    "You ask",
                    Tiles(["Ordinary language", "On the desk you already use"], cols=1),
                )
            ],
            [
                Panel(
                    "Swappable model",
                    Tiles(["Hosted model, in use today", Tile("Local open-weights on a Mac", status="planned")], cols=1),
                    sub="Same tools, either way",
                )
            ],
            [
                Panel(
                    "Native tool calling",
                    Tiles(["Look up a record", "Prepare a draft", "MCP names the interface"], cols=1),
                    sub="Calls go through the server",
                )
            ],
            [
                Panel(
                    "Approvals",
                    Tiles(["Ask it. It drafts. You approve.", "No write path of its own"], cols=1),
                    tone="accent",
                    sub="HITL by architecture, not policy",
                )
            ],
        ],
        gap=64,
        valign="center",
    )
    ask, model, tools, approvals = [c[0] for c in cols]
    apps = d.below(
        tools,
        Panel(
            "Outside apps",
            Tiles([
                Tile("Read-only MCP for Claude or ChatGPT", status="trial"),
                Tile("Drafts from those apps, via Approvals", status="planned"),
            ], cols=1),
            sub="The shop has to allow it",
        ),
        gap=48,
        align="center",
    )
    d.link(ask, model)
    d.link(model, tools)
    d.link(tools, approvals)
    d.link(apps, approvals, start="right", end="bottom", kind="planned", label="drafts, when built")
    return d


def change() -> Diagram:
    d = Diagram(
        "How a change reaches a shop",
        subtitle="The holdout is a different case set, so a narrower gap is a narrowing, not a like-for-like gain",
        tag="DRAFT",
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
                    step=1,
                    sub="Three kinds of cases",
                )
            ],
            [
                Panel(
                    "Last run, in brief",
                    Tiles([
                        "Golden: rule-based parser 16.8%, local 48.4%, hosted 65%",
                        "Red-team: local 93%, hosted 96.5% — neither invented an amount",
                        "Holdout, after rewording tools: local 73.2%, hosted 78.7%",
                        "Gap narrowed from 17 points to about 5",
                    ], cols=1),
                    sub="The holdout is a different set",
                )
            ],
            [
                Panel(
                    "CI",
                    Tiles([
                        "Required status checks must stay green",
                        "A failed check does not ship",
                    ], cols=1),
                    step=2,
                    tone="dark",
                )
            ],
            [
                Panel(
                    "Release",
                    Tiles(["Merge", "Release", "Hosted on Railway"], cols=1),
                    step=3,
                ),
                Panel(
                    "Safety nets",
                    Tiles(["Backups", "A backup counts once it has been restored"], cols=1),
                    tone="neutral",
                ),
            ],
        ],
        gap=52,
        row_gap=32,
        valign="center",
    )
    ev, scores, ci, rest = cols[0][0], cols[1][0], cols[2][0], cols[3]
    release, backups = rest
    d.link(ev, scores)
    d.link(scores, ci)
    d.link(ci, release)
    d.link(release, backups, start="bottom", end="top")
    return d


def layers() -> Diagram:
    d = Diagram(
        "Four layers of the desk",
        subtitle="Top is where you ask. Bottom is where the facts live. Anywhere is still to come.",
        tag="DRAFT",
    )
    stack = d.stack(
        [
            Panel("Anywhere", Tiles(["Other apps, later", Tile("Read-only MCP for Claude or ChatGPT", status="trial")], cols=2),
                  sub="Coming later", status="planned"),
            Panel("Crew", Tiles(["Web desk", "Assistant", "Close / Pitch"], cols=3),
                  sub="Does the work", tone="accent"),
            Panel("Rules", Tiles(["Roles and permissions", "Server-side checks", "Approvals"], cols=3),
                  sub="Keeps it right", tone="dark"),
            Panel("Ledger", Tiles(["Books", "One shop per tenant", "Imports confirmed by a person"], cols=3),
                  sub="The facts"),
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
        "runtime": _runtime,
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
            failed.append((name, type(e).__name__, str(e)[:800]))
            print(f"FAIL {name}: {type(e).__name__}: {e}")
            # still try to write a loose save if the class is LayoutError
            try:
                fn().save(path, png=False, strict=False)
                print(f"  wrote anyway (strict=False) {name}")
            except Exception as e2:
                print(f"  rewrite failed: {e2}")
    if failed:
        print("SOME FAILED", len(failed))
        sys.exit(1)
    print("all ok")


if __name__ == "__main__":
    main()
