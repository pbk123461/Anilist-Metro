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

`index.html` launches the stable experience. `index_beta.html` opens the experimental version. `index_v2.html` remains available as a stable entry, and `index-legacy.html` preserves the legacy source implementation. The desktop interface follows the Metro panorama model: move horizontally between sections, then scroll vertically through each section.

On phones, the app uses a single-column panorama with a bottom navigation bar. Start tiles and search results resize to the available width; filter rows and content rails can scroll horizontally where they need more room. Detail pages and profile lists stack their controls to avoid clipping. Mobile-specific layout rules live in `css/experience.css` so they do not change the desktop layout.

First-run setup appears after AniList confirms a sign-in. It lets you choose the Metro or Fluent presentation and an accent preset, and can be skipped. A guest can still open public pages without completing setup.

## Features

- Browse seasonal anime, search anime and manga, and view airing schedules.
- Track progress in your AniList library when signed in.
- Explore community activity and media details.
- Filter Discover by genres or media tags, and open related titles from detail pages.
- Share supported pages with separate AniList Metro and AniList links.
- Customize the theme, wallpaper, and sound effects.
- Use Quick Access with the keyboard, including arrow keys and Home/End.

## Run locally

The app is plain HTML, CSS, and JavaScript. It has no build step or package installation.

You can open `index.html` directly, or serve the project directory with Python:

```sh
python3 -m http.server 8000
```

Then visit [http://localhost:8000](http://localhost:8000).

## Project structure

- `index.html` and `index_v2.html` launch stable. `index_beta.html` launches experimental. `index-legacy.html` preserves the legacy source.
- `vendor/metro-ui/` contains the vendored Metro UI assets.
- `docs/` contains notes on the app's main modules.
- `docs/notes/` contains historical implementation notes and function inventories.
- `info.txt` documents the stack, runtime, file structure, and validation workflow.
- `xbox360 metro soundeffects/` contains the sound files used by the app.

## Development notes

The app depends on AniList's public GraphQL API. Metro UI assets are kept in the repository; the page also loads Font Awesome and date-fns from CDNs. There is no build step or automated test suite. For UI changes, serve the project locally and inspect the relevant guest and signed-in flows at desktop and phone widths. Keep mobile-only layout changes inside mobile media queries, and check both panorama navigation and bottom navigation on a phone-sized viewport.

## Credits

- [AniList](https://anilist.co/) for its GraphQL API.
- [Metro UI](https://v4.metroui.org.ua/) for the UI components.
- Microsoft for the Windows Phone and Zune interface inspiration.
- [Font Awesome](https://fontawesome.com/) for icons.
- Sound effects adapted from the Xbox 360 Dashboard sound pack by *fantomnotphantom*.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
