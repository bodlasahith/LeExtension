# Change Log

## [0.0.2] - unreleased

### Fixed
- Copy, paste, cut, undo, redo and open-file shortcuts did nothing ("command not found") until you had run **Show Sprite** once, because their commands were only registered after activation. They are now declared in `package.json`, so VS Code activates the extension on first use.
- Clipboard and undo/redo shortcuts are limited to the text editor, so other inputs keep VS Code's default behavior.
- Sprite frames were cut at the wrong height (320/400 px instead of the sheets' real 341/384 px grid), so animations drifted. Frame size is now computed from each image.
- Running **Show Sprite** twice opened a second panel; closing the panel left a stale reference. It now reveals the existing panel and cleans up on close.
- Removed the leftover `Hello World` command, which was listed but not implemented.

### Added
- Marketplace metadata: publisher, description, icon, repository, keywords.
- Content Security Policy on the webview.
- `npm run check`: a plain-Node manifest consistency check.

## [0.0.1]

- Initial release
