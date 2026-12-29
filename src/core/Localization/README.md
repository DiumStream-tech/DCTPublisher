# Localization

The HTML UI owns the user-facing dictionaries in `src/App/wwwroot/languages/en.json` and `fr.json`.
Keep keys aligned between both dictionaries. The C# Core should use culture-aware resources only for backend messages that are not rendered by the web UI.
