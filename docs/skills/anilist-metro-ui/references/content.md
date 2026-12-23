# Content and forms

## Dates

[Date picker](https://v4.metroui.org.ua/datepicker.html) and [calendar picker](https://v4.metroui.org.ua/calendarpicker.html) describe date selection. The datepicker page was unavailable during research. The calendar picker distinguishes input and output formats and offers dialog mode for narrow screens.

For airing navigation use a native date input alongside the existing calendar. Parse YYYY-MM-DD into a local date using numeric year, month and day. Passing the string directly to Date can shift the selected day across time zones. Call selectAiringDate and synchronize the input when the calendar or previous/next controls change the date. Keep the existing calendar available for browsing.

## Countdown

[Metro countdown](https://v4.metroui.org.ua/countdown.html) presents time remaining to a target. Use AniList's airing timestamp in seconds and convert to milliseconds once. Show an airing-now state at zero. Respect the saved relative/absolute preference. Recompute from the current clock rather than decrementing a stored count. Refresh visible labels without rebuilding an entire list or issuing another API request.

## Video

[Metro video](https://v4.metroui.org.ua/video.html) describes a player with poster, playback controls, volume, full screen and aspect ratio. Use the existing video subview for supported trailers. Keep playback user initiated, provide an accessible title and an external viewing link when embedding fails. Stop playback when the subview closes. Native video controls suit direct media URLs. YouTube embeds require their own player behavior.

## Input masks

[Metro input masks](https://v4.metroui.org.ua/input-mask.html) target predefined formats. The documented implementation depends on keydown and does not initialize on mobile. Prefer native date and numeric inputs with validation that also handles paste and composition. AniList usernames and passwords have no fixed mask. Use the existing OAuth redirect and never request or store an AniList password locally.

## Collapse

[Metro collapse](https://v4.metroui.org.ua/collapse.html) associates a toggle with a collapsible content block. Use for long descriptions and optional settings. Use a button with aria-expanded and aria-controls or native details and summary. Keep content readable without animation and update the expanded label when state changes. Avoid collapsing focused controls without moving focus to the toggle.

## Wizard

[Metro wizard](https://v4.metroui.org.ua/wizard.html) organizes sections into steps with previous, next and finish actions. Use for a genuinely sequential flow such as a multi-step tile setup. Keep ordinary settings directly accessible. Validate the current step before advancing, preserve draft choices when going back, and commit only on finish. Show progress and provide cancellation. Focus the new step heading after navigation.
