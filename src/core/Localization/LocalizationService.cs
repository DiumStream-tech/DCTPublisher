using System.Globalization;
using System.Resources;

namespace DCTPublisher.Core.Localization;

public sealed class LocalizationService
{
    private static readonly ResourceManager Resources = new(
        "DCTPublisher.Core.Localization.Strings",
        typeof(LocalizationService).Assembly);

    public object GetTranslations(string requestedLanguage, string systemLanguage)
    {
        var availableLanguages = GetAvailableLanguages();
        var supportedCodes = availableLanguages.Select(item => item.Code).ToHashSet(StringComparer.OrdinalIgnoreCase);
        var language = string.Equals(requestedLanguage, "auto", StringComparison.OrdinalIgnoreCase)
            ? NormalizeLanguage(systemLanguage, supportedCodes)
            : NormalizeLanguage(requestedLanguage, supportedCodes);

        var culture = CultureInfo.GetCultureInfo(language);
        var resourceSet = Resources.GetResourceSet(culture, createIfNotExists: true, tryParents: true)
            ?? Resources.GetResourceSet(CultureInfo.GetCultureInfo("en"), true, true);

        var translations = new Dictionary<string, string>(StringComparer.Ordinal);
        if (resourceSet is not null)
        {
            foreach (System.Collections.DictionaryEntry entry in resourceSet)
            {
                if (entry.Key is string key && entry.Value is string value)
                    translations[key] = value;
            }
        }

        return new { language, translations, availableLanguages };
    }

    private static IReadOnlyList<LanguageOption> GetAvailableLanguages()
    {
        var languages = new Dictionary<string, LanguageOption>(StringComparer.OrdinalIgnoreCase)
        {
            ["en"] = new("en", CultureInfo.GetCultureInfo("en").NativeName)
        };

        var assemblyDirectory = Path.GetDirectoryName(typeof(LocalizationService).Assembly.Location);
        if (!string.IsNullOrEmpty(assemblyDirectory) && Directory.Exists(assemblyDirectory))
        {
            foreach (var directory in Directory.EnumerateDirectories(assemblyDirectory))
            {
                var code = Path.GetFileName(directory);
                var satellitePath = Path.Combine(directory, "DCTPublisher.Core.resources.dll");
                if (!File.Exists(satellitePath))
                    continue;

                try
                {
                    var culture = CultureInfo.GetCultureInfo(code);
                    if (culture.Name.Length == 0)
                        continue;

                    var resources = Resources.GetResourceSet(culture, createIfNotExists: true, tryParents: false);
                    if (resources is not null)
                        languages[culture.TwoLetterISOLanguageName] =
                            new(culture.TwoLetterISOLanguageName, culture.NativeName);
                }
                catch (CultureNotFoundException)
                {
                    // Ignore directories that are not valid resource cultures.
                }
            }
        }

        return languages.Values.OrderBy(item => item.Code, StringComparer.Ordinal).ToArray();
    }

    private static string NormalizeLanguage(string? language, ISet<string> supportedCodes)
    {
        var code = (language ?? "en").Split('-', '_', '.', '@')[0].ToLowerInvariant();
        return supportedCodes.Contains(code) ? code : "en";
    }

    private sealed record LanguageOption(string Code, string Name);
}
