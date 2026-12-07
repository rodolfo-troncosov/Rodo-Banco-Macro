# cards-icon-links

Custom **cards** block. Purpose: Row of small tiles with a line icon and a link label.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row per tile. Cell 1: icon (SVG/image). Cell 2: label as link.

## Behavior

Tiles sit in a horizontal, swipeable row (scroll-snap). Mobile shows 1.25 tiles with a next/prev arrow; from 751px the tiles share the row (max 210px each) and the row only scrolls, with arrows, when they no longer fit. Tiles cut off by the row edge are dimmed. The whole tile is clickable.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
