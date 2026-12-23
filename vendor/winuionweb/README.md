# WinUI on Web

The local controls bundle uses WinUI on Web `2026.1216.2` and Vue 3. The original MIT license and third party notices accompany the distribution. Source is available at https://github.com/Furry-Xiyi/WinUIonWeb.

`controls.js` exports `mountFluentRating(host, initial, onChange)`. It mounts the library Rating component inside a shadow root with the library stylesheet to keep its global styles isolated from Metro. The returned function updates the displayed value. The application loads the bundle when a Fluent rating editor is opened. A shared range input supports half point values.
