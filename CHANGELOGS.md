# Changelog

## 0.0.2

### Workshop
- Subscriber counts for Workshop mods.
- Caching for subscribed and published items.

### Search & Filters
- Search for subscribed mods.
- Tag filtering on the Home page.
- Sorting by update date, subscriber count and title.
- Category and visibility filters for published mods.

### Mod Compatibility
- Multiple mod tags through `mod.json`.
- Dependency support through `requires`.
- Dependency resolution using `workshop_id`.

### Localization
- Centralized .NET RESX localization system.
- English and French translations.
- Automatic system-language detection.
- Manual language selection.

### Linux
- Removed automatic Steam startup.
- DCTPublisher now only detects whether Steam is already running.
- If Steam is closed, the application asks the user to start it manually.
- DCTPublisher no longer launches Steam as a child process on Linux.

## 0.0.1

### First Release
- Subscriptions and published mods, with preview images.
- Publish and update mods on the Steam Workshop.
- Game detection and license check.
- Application updates from GitHub.
- Dark and light themes.
- English and French interface, following the system language.
- Application logo and menu shortcut.
- Windows x64 support.
