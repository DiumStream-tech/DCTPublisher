using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Nodes;
using DCTPublisher.Core.Models;
using DCTPublisher.Core.Localization;
using DCTPublisher.Core.Settings;
using DCTPublisher.Core.Steam;
using DCTPublisher.Core.Updates;
using DCTPublisher.Core.Workshop;

namespace DCTPublisher.Core.Services;

public sealed class AppBridge(SettingsService settings, WorkshopService workshop, SteamService steam, UpdateService updates, LocalizationService localization)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public bool RestartPending => updates.RestartPending;

    /// <summary>Commands that do not touch Steam and can run while another one is busy.</summary>
    public static bool IsIndependent(string raw) =>
        raw.Contains("\"command\":\"checkUpdate\"") || raw.Contains("\"command\":\"openPage\"");

    public string Handle(string raw)
    {
        string id = Guid.NewGuid().ToString("N");
        try
        {
            using var doc = JsonDocument.Parse(raw);
            var root = doc.RootElement;
            id = root.TryGetProperty("id", out var idEl) ? idEl.GetString() ?? id : id;
            var command = root.TryGetProperty("command", out var cmdEl) ? cmdEl.GetString() : null;
            var data = root.TryGetProperty("data", out var dataEl) ? dataEl : default;

            object result = command switch
            {
                "getSettings" => new { settings = settings.Load(), steam = steam.GetStatus(), appVersion = UpdateService.CurrentVersion, systemLanguage = SystemLanguage() },
                "getTranslations" => localization.GetTranslations(ReadString(data, "language", "auto"), SystemLanguage()),
                "saveSettings" => SaveSettings(data),
                "getSteamStatus" => steam.RefreshStatus(),
                "showWorkshopEULA" => ShowWorkshopEULA(),
                "getSubscriptions" => new { items = steam.GetSubscribedItems(ReadBool(data, "force")) },
                "getPublishedMods" => new { items = steam.GetPublishedItems(ReadBool(data, "force")) },
                "checkUpdate" => updates.Check(ReadBool(data, "force")),
                "installUpdate" => updates.Install(),
                "openPage" => OpenPage(ReadString(data, "page"), data),
                "browseFolder" => BrowseFolder(),
                "savePreview" => SavePreview(data),
                "validateModFolder" => workshop.ValidateModFolder(ReadString(data, "folder")),
                "preparePublish" => PublishMod(data),
                _ => throw new InvalidOperationException($"Unknown command: {command}")
            };
            return JsonSerializer.Serialize(new BridgeResponse(id, true, result), JsonOptions);
        }
        catch (Exception ex)
        {
            return JsonSerializer.Serialize(new BridgeResponse(id, false, null, ex.Message), JsonOptions);
        }
    }


    // The web view often reports English whatever the desktop uses: read the system locale.
    private static string SystemLanguage()
    {
        if (OperatingSystem.IsLinux())
        {
            // Same order of priority as gettext. KDE sets LANGUAGE.
            foreach (var name in new[] { "LANGUAGE", "LC_ALL", "LC_MESSAGES", "LANG" })
            {
                var value = Environment.GetEnvironmentVariable(name);
                if (string.IsNullOrWhiteSpace(value) || value == "C" || value.StartsWith("C.") || value == "POSIX") continue;
                return value.Split(':', '_', '.', '-', '@')[0].ToLowerInvariant();
            }
        }
        return System.Globalization.CultureInfo.CurrentUICulture.TwoLetterISOLanguageName;
    }

    // Only these pages can be opened: the interface never supplies an address. For the
    // "workshop" page it only ever supplies a numeric item ID, which is validated and
    // substituted into a fixed URL template below, never used as-is.
    private static object OpenPage(string page, JsonElement data)
    {
        var url = page switch
        {
            "store" => $"https://store.steampowered.com/app/{SteamService.GameAppId}/",
            "releases" => UpdateService.RepositoryUrl + "/releases",
            "agreement" => "https://steamcommunity.com/sharedfiles/workshoplegalagreement",
            "changelog" => UpdateService.RepositoryUrl + "/blob/main/CHANGELOGS.md",
            "workshop" => WorkshopItemUrl(data),
            _ => throw new InvalidOperationException("Unknown page.")
        };
        using var process = OperatingSystem.IsLinux()
            ? Process.Start(new ProcessStartInfo("xdg-open") { ArgumentList = { url } })
            : Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
        return new { opened = true };
    }

    private static string WorkshopItemUrl(JsonElement data)
    {
        if (!ulong.TryParse(ReadString(data, "id"), out var workshopId) || workshopId == 0)
            throw new InvalidOperationException("A valid Workshop item ID is required.");
        return $"https://steamcommunity.com/sharedfiles/filedetails/?id={workshopId}";
    }

    private object ShowWorkshopEULA()
    {
        steam.ShowWorkshopEULA();
        return new { opened = true };
    }

    private object SavePreview(JsonElement data)
    {
        var folder = ReadString(data, "folder");
        var fileName = ReadString(data, "fileName").ToLowerInvariant();
        var base64 = ReadString(data, "base64");
        if (string.IsNullOrWhiteSpace(folder) || !Directory.Exists(folder))
            return new { success = false, error = "Select a valid mod folder before choosing a preview image." };
        if (fileName is not ("preview.png" or "preview.jpg"))
            return new { success = false, error = "Only PNG and JPG preview images are supported." };
        if (base64.Length > 1_400_000)
            return new { success = false, error = "The preview image exceeds the 1 MB limit." };
        byte[] bytes;
        try { bytes = Convert.FromBase64String(base64); }
        catch { return new { success = false, error = "The preview image data is invalid." }; }
        if (bytes.Length == 0 || bytes.Length >= 1024 * 1024)
            return new { success = false, error = "The preview image must be smaller than 1 MB." };

        var directory = Directory.CreateTempSubdirectory("DCTPublisher-preview-").FullName;
        var destination = Path.Combine(directory, fileName);
        File.WriteAllBytes(destination, bytes);
        return new { success = true, path = destination, fileName };
    }

    private object PublishMod(JsonElement data)
    {
        var folder = ReadString(data, "folder");
        var title = ReadString(data, "title").Trim();
        var description = ReadString(data, "description");
        var category = ReadString(data, "category", "Content");
        var visibility = ReadString(data, "visibility", "Public");
        var changeNote = ReadString(data, "changeNote");
        if (System.Text.Encoding.UTF8.GetByteCount(changeNote) > 8000)
            return new { success = false, error = "The change note must not exceed 8,000 UTF-8 bytes." };
        var mode = ReadString(data, "mode", "new");
        var previewPath = ReadString(data, "previewPath");
        ulong workshopId = 0;
        if (mode == "update")
        {
            if (!ulong.TryParse(ReadString(data, "workshopId"), out workshopId) || workshopId == 0)
                return new { success = false, error = "Select one of your published Workshop items before updating." };
        }

        if (string.IsNullOrWhiteSpace(title))
            return new { success = false, error = "A Workshop title is required." };
        if (System.Text.Encoding.UTF8.GetByteCount(title) > 128)
            return new { success = false, error = "The Workshop title must not exceed 128 UTF-8 bytes." };
        if (System.Text.Encoding.UTF8.GetByteCount(description) > 8000)
            return new { success = false, error = "The Workshop description must not exceed 8,000 UTF-8 bytes." };

        var validation = workshop.ValidateModFolder(folder);
        if (validation.GetType().GetProperty("valid")?.GetValue(validation) is not bool valid || !valid)
            return new { success = false, error = validation.GetType().GetProperty("error")?.GetValue(validation)?.ToString() ?? "The mod folder is invalid." };

        return steam.Publish(folder, title, description, category, visibility, changeNote, workshopId,
            string.IsNullOrWhiteSpace(previewPath) ? null : previewPath);
    }

    private object SaveSettings(JsonElement data)
    {
        var current = settings.Load();
        var next = new AppSettings
        {
            Theme = ReadString(data, "theme", current.Theme),
            Language = ReadString(data, "language", current.Language),
            SidebarCollapsed = ReadBool(data, "sidebarCollapsed", current.SidebarCollapsed),
            GameFolder = ReadString(data, "gameFolder", current.GameFolder)
        };
        return new { settings = settings.Save(next) };
    }

    private static string ReadString(JsonElement data, string key, string fallback = "")
        => data.ValueKind == JsonValueKind.Object && data.TryGetProperty(key, out var v) && v.ValueKind == JsonValueKind.String
            ? v.GetString() ?? fallback : fallback;

    private static bool ReadBool(JsonElement data, string key, bool fallback = false)
        => data.ValueKind == JsonValueKind.Object && data.TryGetProperty(key, out var v) && v.ValueKind is JsonValueKind.True or JsonValueKind.False
            ? v.GetBoolean() : fallback;

    private static object BrowseFolder()
    {
        try
        {
            if (OperatingSystem.IsLinux())
            {
                // Native dialog of the current desktop first; the other one only if it is not installed.
                var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
                var kdialog = (Command: "kdialog", Args: new[] { "--getexistingdirectory", home, "--title", "Select mod folder" });
                var zenity = (Command: "zenity", Args: new[] { "--file-selection", "--directory", "--title=Select mod folder" });
                var isKde = (Environment.GetEnvironmentVariable("XDG_CURRENT_DESKTOP") ?? "").Contains("KDE", StringComparison.OrdinalIgnoreCase);
                foreach (var picker in isKde ? new[] { kdialog, zenity } : new[] { zenity, kdialog })
                {
                    var (started, selected) = RunPicker(picker.Command, picker.Args);
                    if (!started) continue;
                    return Directory.Exists(selected)
                        ? new { cancelled = false, path = selected }
                        : new { cancelled = true };
                }
                return new { cancelled = true, error = "Install kdialog or zenity to choose a folder." };
            }
            if (OperatingSystem.IsMacOS())
            {
                var psi = new ProcessStartInfo("osascript", "-e \"POSIX path of (choose folder)\"")
                { RedirectStandardOutput = true, RedirectStandardError = true, UseShellExecute = false };
                using var process = Process.Start(psi);
                if (process is null) return new { cancelled = true };
                var selected = process.StandardOutput.ReadToEnd().Trim();
                process.WaitForExit();
                return process.ExitCode == 0 && Directory.Exists(selected)
                    ? new { cancelled = false, path = selected }
                    : new { cancelled = true };
            }
            if (OperatingSystem.IsWindows())
            {
                var script = "[Console]::OutputEncoding=New-Object System.Text.UTF8Encoding($false); Add-Type -AssemblyName System.Windows.Forms; $d=New-Object System.Windows.Forms.FolderBrowserDialog; if($d.ShowDialog() -eq 'OK'){[Console]::Write($d.SelectedPath)}";
                var psi = new ProcessStartInfo("powershell", $"-NoProfile -STA -Command \"{script}\"")
                { RedirectStandardOutput = true, RedirectStandardError = true, UseShellExecute = false, CreateNoWindow = true,
                  StandardOutputEncoding = System.Text.Encoding.UTF8 };
                using var process = Process.Start(psi);
                if (process is null) return new { cancelled = true };
                var selected = process.StandardOutput.ReadToEnd().Trim();
                process.WaitForExit();
                return Directory.Exists(selected) ? new { cancelled = false, path = selected } : new { cancelled = true };
            }
        }
        catch (Exception ex)
        {
            return new { cancelled = true, error = ex.Message };
        }
        return new { cancelled = true, error = "No folder picker is available." };
    }

    private static (bool Started, string? Path) RunPicker(string command, string[] arguments)
    {
        try
        {
            var start = new ProcessStartInfo(command)
            {
                RedirectStandardOutput = true,
                UseShellExecute = false
            };
            foreach (var argument in arguments) start.ArgumentList.Add(argument);
            using var process = Process.Start(start);
            if (process is null) return (false, null);
            var selected = process.StandardOutput.ReadToEnd().Trim();
            process.WaitForExit();
            return (true, process.ExitCode == 0 ? selected : null);
        }
        catch { return (false, null); }
    }
}
