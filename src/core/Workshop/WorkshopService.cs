using System.Text.Json;

namespace DCTPublisher.Core.Workshop;

public sealed class WorkshopService
{
    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".json", ".txt", ".md", ".png", ".jpg", ".uplugin", ".pak", ".utoc", ".ucas", ".wav", ".ogg"
    };

    private const long MaxModBytes = 2L * 1024 * 1024 * 1024;
    private const long MaxPreviewBytes = 1024L * 1024;

    public object ValidateModFolder(string folder)
    {
        if (string.IsNullOrWhiteSpace(folder) || !Directory.Exists(folder))
            return new { valid = false, error = "The selected mod folder does not exist." };

        var manifest = Path.Combine(folder, "mod.json");
        if (!File.Exists(manifest))
            return new { valid = false, error = "mod.json was not found in the selected folder." };

        var files = Directory.EnumerateFiles(folder, "*", SearchOption.AllDirectories)
            .Where(path => !IsIgnored(path))
            .ToArray();

        var unsupported = files.Where(path => !AllowedExtensions.Contains(Path.GetExtension(path))).ToArray();
        if (unsupported.Length > 0)
            return new { valid = false, error = $"Unsupported file extension: {Path.GetExtension(unsupported[0])}" };

        long total = 0;
        foreach (var file in files)
        {
            try { total += new FileInfo(file).Length; }
            catch { return new { valid = false, error = "A file could not be read." }; }
            if (total > MaxModBytes)
                return new { valid = false, error = "The mod folder exceeds the 2 GB limit." };
        }

        string title = Path.GetFileName(Path.TrimEndingDirectorySeparator(folder));
        string description = "";
        string modId = "";
        string category = "Content";
        ulong workshopId = 0;
        try
        {
            using var document = JsonDocument.Parse(File.ReadAllText(manifest), new JsonDocumentOptions
            {
                AllowTrailingCommas = true,
                CommentHandling = JsonCommentHandling.Skip
            });
            var root = document.RootElement;
            if (root.TryGetProperty("id", out var idElement) && idElement.ValueKind == JsonValueKind.String)
                modId = idElement.GetString() ?? "";
            if (root.TryGetProperty("name", out var name)) title = name.GetString() ?? title;
            if (root.TryGetProperty("description", out var desc)) description = desc.GetString() ?? "";
            if (root.TryGetProperty("workshop_id", out var wid))
            {
                if (wid.ValueKind == JsonValueKind.Number && wid.TryGetUInt64(out var parsed)) workshopId = parsed;
                else if (wid.ValueKind == JsonValueKind.String && ulong.TryParse(wid.GetString(), out var parsedString)) workshopId = parsedString;
            }
            if (root.TryGetProperty("tags", out var tags) && tags.ValueKind == JsonValueKind.Array)
            {
                var tag = tags.EnumerateArray().FirstOrDefault();
                if (tag.ValueKind == JsonValueKind.String) category = tag.GetString() ?? category;
            }
        }
        catch (Exception ex) when (ex is JsonException or InvalidOperationException or IOException)
        {
            return new { valid = false, error = $"mod.json is invalid: {ex.Message}" };
        }

        var preview = new[] { "preview.png", "preview.jpg" }
            .Select(name => Path.Combine(folder, name))
            .FirstOrDefault(File.Exists);
        if (preview is not null && new FileInfo(preview).Length >= MaxPreviewBytes)
            return new { valid = false, error = "preview.png / preview.jpg must be smaller than 1 MB." };

        if (string.IsNullOrWhiteSpace(modId) || modId.Length > 64 || !System.Text.RegularExpressions.Regex.IsMatch(modId, "^[A-Za-z0-9_-]+$"))
            return new { valid = false, error = "mod.json id is required and must contain only letters, numbers, underscores or hyphens (64 characters maximum)." };

        return new
        {
            valid = true,
            modId,
            folder,
            folderName = Path.GetFileName(Path.TrimEndingDirectorySeparator(folder)),
            fileCount = files.Length,
            totalBytes = total,
            title,
            description,
            category,
            workshopId,
            hasPreview = preview is not null,
            previewPath = preview
        };
    }

    private static bool IsIgnored(string path)
    {
        var name = Path.GetFileName(path);
        return name.Equals(".DS_Store", StringComparison.OrdinalIgnoreCase)
            || name.Equals("Thumbs.db", StringComparison.OrdinalIgnoreCase)
            || name.Equals("desktop.ini", StringComparison.OrdinalIgnoreCase)
            || path.Split(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
                .Any(part => part.Equals("__MACOSX", StringComparison.OrdinalIgnoreCase));
    }
}
