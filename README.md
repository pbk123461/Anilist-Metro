# AniList Metro

AniList Metro is a browser-based open-source anime and manga tracker with a Windows Phone and Zune-inspired interface. It uses the AniList GraphQL API and supports browsing without signing in.

[Open the live demo](https://anilist-metro.netlify.app/)

## Screenshots

### Desktop

![AniList Metro on desktop](output/playwright/anilist-metro.png)

### Mobile

![AniList Metro on mobile](output/playwright/anilist-metro-mobile.png)

## Use the app

Open the demo and choose **Guest Mode** to browse without an AniList account. Sign in to sync your anime and manga lists with AniList.

`index.html` is the primary entry and includes the beta library. `index_v2.html` remains available as the stable comparison entry; `index-legacy.html` preserves the legacy source implementation. The interface follows the Metro panorama model: users move horizontally between oversized section pivots, then scroll vertically within each section's content area. New screens should preserve that continuous canvas instead of becoming conventional standalone pages.

## Features

- Browse seasonal anime, search anime and manga, and view airing schedules.
- Track progress in your AniList library when signed in.
- Explore community activity and media details.
- Customize the theme, wallpaper, and sound effects.

## Run locally

The app is plain HTML, CSS, and JavaScript. It has no build step or package installation.

You can open `index.html` directly, or serve the project directory with Python:

```sh
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Project structure

- `index.html` contains the primary legacy-first application; `index_v2.html` is the stable comparison entry and `index-legacy.html` is the preserved legacy source.
- `vendor/metro-ui/` contains the vendored Metro UI assets.
- `docs/` contains notes on the app's main modules.
- `docs/notes/` contains historical implementation notes and function inventories.
- `info.txt` documents the stack, runtime, file structure, and validation workflow.
- `xbox360 metro soundeffects/` contains the sound files used by the app.

## Development notes

The app depends on AniList's public GraphQL API. Metro UI assets are kept in the repository; the page also loads Font Awesome and date-fns from CDNs. Need to polish this project as it is still riddled with minor inconveniences and bugs

## Credits

- [AniList](https://anilist.co/) for its GraphQL API.
- [Metro UI](https://v4.metroui.org.ua/) for the UI components.
- Microsoft for the Windows Phone and Zune interface inspiration.
- [Font Awesome](https://fontawesome.com/) for icons.
- Sound effects adapted from the Xbox 360 Dashboard sound pack by *fantomnotphantom*.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
