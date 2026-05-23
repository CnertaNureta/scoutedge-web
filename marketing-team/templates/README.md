# templates/

Brand asset templates and reference material — **system folder, inputs only**. Skills read from
here for style reference; they never overwrite it.

## What goes here

| Path | Holds |
|---|---|
| `social-creatives/` | Reference images for the `social-creative` skill — style/vibe inspiration. |
| `deck-template.*` | A branded slide-deck template, if/when decks become a workflow. |
| `email-template.*` | A reference Beehiiv layout, if a fixed layout is adopted. |

## How templates are used (reference-based method)

Skills study these for **patterns**, not for copying:

- `social-creative` scans `social-creatives/` to borrow a *vibe* (layout energy, color mood,
  type treatment) — then generates a custom design, never a clone.
- A future `branded-deck` skill would analyze a deck template, extract the rules (hex codes,
  margins, typography, layout patterns), and output decks matching that system.

## Adding a template

1. Drop the file in the right subfolder.
2. If it should drive a new skill, ask Claude to analyze it first ("document the brand colors,
   margins, typography, layout patterns — generate a design report"), then build the skill from
   that report.
