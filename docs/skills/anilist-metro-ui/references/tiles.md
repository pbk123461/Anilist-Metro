# Tiles

## Sources and interpretation

- [Metro UI v2 tiles](https://v2.metroui.org.ua/tiles.html) describes numeric and status badges, including activity, alert, available, away, busy, newMessage, paused, playing, unavailable, error and attention. Its size names differ from v4.
- [Metro UI v3 tiles](http://v3.metroui.org.ua/tiles.html) is a historical reference for live tile motion. The page was inaccessible during research. Verify its examples when available before claiming exact parity.
- [Metro UI v4 tiles](https://v4.metroui.org.ua/tiles.html) documents small, medium, wide and large sizes, icon and branding elements, top and bottom badges, selected state, covers, effects and grid grouping.

## Layout

Use the existing Start grid and size controls. Treat small as a compact icon target, medium as the standard square, wide as a horizontal feature and large as a larger square. Ensure grid spans agree with the rendered dimensions at each breakpoint. Preserve tile order when resizing. Avoid dense packing if it changes the visual order relative to keyboard focus.

A tile should have one primary action and an accessible name. Place branding near the bottom when space permits. Use a compact badge for unread counts and meaningful status glyphs for state. Hide zero counts unless zero itself conveys useful information. Bound large counts visually while exposing the full value accessibly. Never make a decorative icon the only accessible label.

## Image sets

Inspect js/experience.js and js/tiles.js and confirm which copies the entry point imports. The existing image preference key is metro_tile_image_sets. Keep each tile's image choices independent. In edit mode show a preview of the selected size and provide a way to replace or clear its images. Use one clear image for a small tile, and consider multiple images for wide or large surfaces. Crop with object-fit and preserve readable labels over artwork. Use a local fallback when an image fails. Avoid fetching artwork for hidden tiles unnecessarily.

## Motion and input

Use the existing live tile faces and motion rules. Clip translated faces to the tile boundary. Distinguish the primary click action from timed face changes and edit-mode dragging. A click should activate once, with brief press feedback. Do not require hover to reveal essential information. Pause recurring effects when the document is hidden and honor prefers-reduced-motion. Keep drag reordering usable by keyboard or provide move controls for touch users.

## Editing

Verify add, remove, resize, reorder, image replacement and reset independently. Changes should persist after reload. Cancelling an edit should leave the previous configuration intact when the UI promises cancellation. Make sure edit controls do not trigger the tile destination.
