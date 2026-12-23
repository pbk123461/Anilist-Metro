---
name: anilist-metro-ui
description: Design, implement and verify AniList Metro UI changes in this repository. Use for Start tiles, live tile imagery and badges, charms, gestures, feedback, media panels, date controls, dialogs and tabs.
---

# AniList Metro UI

## Start here

Read AGENTS.md, then inspect the entry point the user names and its actual script and stylesheet imports. The root files and stable-v7 copies can differ. Do not assume a file under js is loaded by every entry point. Preserve existing edits and the stable comparison.

Use the Metro UI documentation as design guidance. This app uses dependency-free JavaScript and existing local assets. Adding the library's automatic role initialization can duplicate the app's event handlers. Check initialization before introducing a component.

## Choose the component

Read the relevant reference before implementing a change.

- [Tiles](references/tiles.md) covers sizes, image sets, badges, motion, editing and navigation.
- [Interactions](references/interactions.md) covers charms, ripples, touch, feedback, hints, dialogs and tabs.
- [Content and forms](references/content.md) covers dates, countdowns, video, masks, collapse and wizards.
- [Verification](references/verification.md) gives manual checks and common integration failures.

## Design and integration

Use square corners, flat surfaces, lowercase interface labels and existing theme variables. Preserve user-provided titles and names. Use the existing panorama and subview navigation. New sections require synchronized zero-based section indices and navigation targets.

Inspect the current owner of state before adding another listener. Keep existing localStorage keys and declared globals. Persist preferences on user changes and validate saved values when reading. Handle missing elements when a shared script runs on another entry point.

Prefer native interactive elements. Give icon buttons accessible names, expose selected and expanded states, and keep keyboard focus visible. Respect reduced motion. Avoid intercepting text entry, native zoom or ordinary scrolling.

Keep AniList OAuth and API behavior intact. Never collect AniList passwords in the app. Use the existing API client and its rate-limit and token-expiry handling for data operations.

## Finish

Check desktop and narrow layouts, keyboard operation, persistence after reload and relevant guest and signed-in paths. Test the actual entry points touched. Report checks that could not be performed.
