# Verification

## Run locally

From the repository root run python3 -m http.server 8000 and open http://localhost:8000. Check the entry point actually changed. There is no build or automated test suite. Inspect the browser console and network panel during relevant interactions.

## Desktop and mobile

- Navigate every panorama section using the visible controls and keyboard. Check focus order and Escape in subviews.
- Open charms at all four edges. Change opacity, reload, and confirm the bar stays usable. Check mobile safe areas and bottom navigation.
- Click tiles using pointer, touch and keyboard. Verify one activation per action and no lingering ripple overlay.
- Edit tile sizes and artwork. Check previews, missing images, badges, ordering, persistence and reset. Verify normal tile actions do not run while editing.
- Enable reduced motion and check that live tile transitions and ripples stop.
- Change airing dates with the picker and calendar. Check month boundaries and local dates. Confirm countdown preferences survive reload.
- Open and close a trailer. Verify playback stops. Test the external link when embedding is unavailable.
- Expand and collapse descriptions. Navigate tabs with arrows, Home and End. Confirm selected state matches the visible panel.
- Check notification dismissal and inbox navigation. Repeated refresh should not duplicate notices.
- Test a short confirmation and cancel it. Check focus restoration. For a wizard, test invalid input, back, cancel and finish.

## Data flows

Use guest mode for public browsing. Where authorized, verify signed-in list changes and inbox behavior with the existing OAuth flow. Check errors and rate-limit handling when changing API calls. Avoid recording account tokens or personal data in screenshots and repository files.

## Static checks

Run git diff --check and node --check on changed JavaScript files. Inspect script order and stylesheet links in each affected HTML entry. A syntax check cannot establish that a global exists at runtime. Check the actual browser for missing globals and duplicate event handlers.
