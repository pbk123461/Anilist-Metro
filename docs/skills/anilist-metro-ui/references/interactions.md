# Interactions

## Charms

[Metro charms](https://v4.metroui.org.ua/charms.html) supports right, left, top and bottom placement and opacity between zero and one. Use the app's quick access bar and preferences. Keep the handle discoverable and ensure opacity never makes controls illegible. Apply placement to the panel and its handle together. Persist validated choices using metro_charms_position and metro_charms_opacity. Close on Escape, restore focus to the opener, and keep closed content inert. Test placement with mobile safe areas and the bottom navigation.

## Ripple and touch

[Metro ripple](https://v4.metroui.org.ua/ripple.html) supports a target, color and opacity. The app's js/metro-components.js creates a temporary, decorative wave on supported controls. Clip it to the target, remove it after animation and center it for keyboard activation. Do not let the overlay intercept events. Disable motion when reduced motion is requested.

[Metro touch](https://v4.metroui.org.ua/touch.html) distinguishes directional swipes, taps and pinch gestures. Prefer Pointer Events or passive touch listeners for specific surfaces. Track the initial pointer and displacement, reject ambiguous diagonal movement and cancel on pointer cancellation. Exclude inputs and interactive descendants. Leave browser zoom and normal scrolling available. Do not add a document-wide gesture handler that competes with the panorama.

## Feedback

[Toast](https://v4.metroui.org.ua/toast.html) is short feedback for completed actions. Use showToast for a save confirmation. [Notify](https://v4.metroui.org.ua/notify.html) supports richer messages and actions. Use the app's notice stack for incoming inbox messages, with an explicit dismiss control and an open-inbox action. Keep unread state tied to the actual inbox. Avoid repeatedly announcing the same item on refresh. Use polite live regions and allow time to read actionable messages.

[Hints](https://v4.metroui.org.ua/hints.html) describe controls on hover or focus. Provide an accessible name independently of the hint. Keep hints within the viewport and dismiss them on Escape. Do not put essential instructions exclusively in hover content.

## Dialogs and tabs

[Dialogs](https://v4.metroui.org.ua/dialog.html) can be predefined or created at runtime. Prefer the existing subview for complex editing and a confirmation dialog for a short decision. Label the dialog, manage focus on open and close, and keep background interaction inactive while modal. Handle cancellation without saving.

[Tabs](https://v4.metroui.org.ua/tabs.html) support horizontal, vertical and bottom placement with linked content. [Material tabs](https://v4.metroui.org.ua/tabs-material.html) use a compact tab bar and active indicator. Reuse existing pivots for library and community modes. Set tablist, tab and panel relationships, aria-selected and roving tabindex. Support arrow keys and Home/End. Keep activation synchronized with the existing click handlers and scroll the selected tab into view on narrow screens.
