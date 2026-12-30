# Localization

All application translations are maintained in .NET resource files:

- `Strings.resx`: English (default language)
- `Strings.fr.resx`: French

`LocalizationService` resolves the requested language (`auto`, `en`, or `fr`) and exposes the selected resource table through `AppBridge`. The web UI consumes that table through the `getTranslations` bridge command; it does not contain its own translation dictionaries.

When adding or changing a visible UI string, add the same resource key to both `.resx` files. Keep the keys aligned. Missing system languages fall back to English, and the user's manual language selection remains stored in application settings.
