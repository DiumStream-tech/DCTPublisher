using System.Diagnostics;
using System.IO.Compression;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Text.Json;

namespace DCTPublisher.Core.Updates;

/// <summary>Updates the application from the GitHub releases of the project.</summary>
public sealed class UpdateService
{
    public const string RepositoryUrl = "https://github.com/DiumStream-tech/DCTPublisher";
    private const string LatestApi = "https://api.github.com/repos/DiumStream-tech/DCTPublisher/releases/latest";
    private static readonly string AssetName =
        OperatingSystem.IsWindows() ? "DCTPublisher-windows-x64.zip" : "DCTPublisher-linux-x64.zip";
    private static bool CanSelfUpdate => OperatingSystem.IsLinux() || OperatingSystem.IsWindows();
    private static readonly HttpClient Http = CreateClient();

    private Release? _latest;
    private DateTime _checkedAt;

    public bool RestartPending { get; private set; }

    public static string CurrentVersion => Normalize(Assembly.GetEntryAssembly()?.GetName().Version).ToString(3);

    private sealed record Release(Version Version, string? AssetUrl, string? Sha256);

    public object Check(bool force = false)
    {
        try
        {
            // GitHub limits anonymous requests: keep the answer for an hour.
            if (force || _latest is null || DateTime.UtcNow - _checkedAt > TimeSpan.FromHours(1))
            {
                _latest = FetchLatest();
                _checkedAt = DateTime.UtcNow;
            }
            var available = _latest is not null && _latest.Version > Normalize(Assembly.GetEntryAssembly()?.GetName().Version);
            return new
            {
                available,
                current = CurrentVersion,
                latest = _latest?.Version.ToString(3),
                canInstall = available && CanSelfUpdate && _latest?.AssetUrl is not null && _latest.Sha256 is not null
            };
        }
        catch (Exception ex)
        {
            return new { available = false, current = CurrentVersion, latest = (string?)null, canInstall = false, error = ex.Message };
        }
    }

    public object Install()
    {
        Check();
        var release = _latest;
        if (!CanSelfUpdate || release?.AssetUrl is null || release.Sha256 is null)
            throw new InvalidOperationException("No installable update was found.");
        if (release.Version <= Normalize(Assembly.GetEntryAssembly()?.GetName().Version))
            throw new InvalidOperationException("DCTPublisher is already up to date.");

        var work = Directory.CreateTempSubdirectory("DCTPublisher-update-").FullName;
        var archive = Path.Combine(work, AssetName);
        using (var source = Http.GetStreamAsync(release.AssetUrl).GetAwaiter().GetResult())
        using (var target = File.Create(archive))
            source.CopyTo(target);

        using (var stream = File.OpenRead(archive))
        {
            var actual = Convert.ToHexString(SHA256.HashData(stream));
            if (!actual.Equals(release.Sha256, StringComparison.OrdinalIgnoreCase))
                throw new InvalidOperationException("The downloaded update is corrupted (SHA-256 mismatch).");
        }

        var staging = Path.Combine(work, "files");
        ZipFile.ExtractToDirectory(archive, staging);
        if (!File.Exists(Path.Combine(staging, "DCTPublisher.dll")))
            throw new InvalidOperationException("The update archive does not contain DCTPublisher.");

        // Files are replaced once this process has exited, then the application restarts.
        var start = OperatingSystem.IsWindows()
            ? WindowsInstaller(staging, work)
            : LinuxInstaller(staging, work);
        using var process = Process.Start(start) ?? throw new InvalidOperationException("The update could not be started.");
        RestartPending = true;
        return new { restarting = true };
    }

    private static ProcessStartInfo LinuxInstaller(string staging, string work)
    {
        const string script = "while kill -0 \"$1\" 2>/dev/null; do sleep 0.5; done; "
            + "cp -a \"$2\"/. \"$3\"/ && chmod +x \"$3/DCTPublisher\" && rm -rf \"$4\"; exec \"$3/DCTPublisher\""; // Restart even if the copy failed.
        var start = new ProcessStartInfo("/bin/sh") { UseShellExecute = false };
        foreach (var argument in new[] { "-c", script, "sh", Environment.ProcessId.ToString(), staging, AppContext.BaseDirectory, work })
            start.ArgumentList.Add(argument);
        return start;
    }

    private static ProcessStartInfo WindowsInstaller(string staging, string work)
    {
        // Paths travel as environment variables, so no character in them is read as code.
        // Restart even if the copy failed.
        const string script = "$ErrorActionPreference = 'Stop'; "
            + "Wait-Process -Id ([int]$env:DCT_PID) -ErrorAction SilentlyContinue; "
            + "try { Get-ChildItem -LiteralPath $env:DCT_SOURCE -Force | Copy-Item -Destination $env:DCT_TARGET -Recurse -Force; "
            + "Remove-Item -LiteralPath $env:DCT_WORK -Recurse -Force } "
            + "finally { [System.Diagnostics.Process]::Start((Join-Path $env:DCT_TARGET 'DCTPublisher.exe')) | Out-Null }";
        var start = new ProcessStartInfo("powershell") { UseShellExecute = false, CreateNoWindow = true };
        foreach (var argument in new[] { "-NoProfile", "-Command", script })
            start.ArgumentList.Add(argument);
        start.Environment["DCT_PID"] = Environment.ProcessId.ToString();
        start.Environment["DCT_SOURCE"] = staging;
        start.Environment["DCT_TARGET"] = AppContext.BaseDirectory;
        start.Environment["DCT_WORK"] = work;
        return start;
    }

    private static Release? FetchLatest()
    {
        using var response = Http.GetAsync(LatestApi).GetAwaiter().GetResult();
        if (response.StatusCode == HttpStatusCode.NotFound) return null; // No release published yet.
        response.EnsureSuccessStatusCode();
        using var document = JsonDocument.Parse(response.Content.ReadAsStringAsync().GetAwaiter().GetResult());
        var root = document.RootElement;
        var tag = root.GetProperty("tag_name").GetString()?.TrimStart('v', 'V');
        if (!Version.TryParse(tag, out var version)) return null;

        string? url = null, sha256 = null;
        foreach (var asset in root.GetProperty("assets").EnumerateArray())
        {
            if (asset.GetProperty("name").GetString() != AssetName) continue;
            url = asset.GetProperty("browser_download_url").GetString();
            if (url?.StartsWith(RepositoryUrl + "/releases/download/", StringComparison.OrdinalIgnoreCase) != true) url = null;
            if (asset.TryGetProperty("digest", out var digest) && digest.GetString() is { } value && value.StartsWith("sha256:"))
                sha256 = value["sha256:".Length..];
        }
        return new Release(Normalize(version), url, sha256);
    }

    private static Version Normalize(Version? v) =>
        v is null ? new Version(0, 0, 0) : new Version(v.Major, v.Minor, Math.Max(v.Build, 0));

    private static HttpClient CreateClient()
    {
        var client = new HttpClient { Timeout = TimeSpan.FromMinutes(5) };
        client.DefaultRequestHeaders.UserAgent.ParseAdd("DCTPublisher");
        return client;
    }
}
