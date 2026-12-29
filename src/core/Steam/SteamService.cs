using System.Diagnostics;
using Steamworks;

namespace DCTPublisher.Core.Steam;

/// <summary>Steamworks.NET integration for DataCenter Tycoon Workshop (AppID 5458740).</summary>
public sealed class SteamService : IDisposable
{
    public const uint GameAppId = 5458740;
    private bool _initialized;
    private string _status = "not_initialized";
    private string _message = "Steam has not been initialized.";
    private string _personaName = "";
    private ulong _steamId;
    private CallResult<CreateItemResult_t>? _createResult;
    private CallResult<SubmitItemUpdateResult_t>? _submitResult;
    private CallResult<SteamUGCQueryCompleted_t>? _queryResult;
    // The Workshop legal agreement can only be observed through a publish response:
    // this remembers the last one so the Settings diagnostics do not have to guess.
    private bool _legalAgreementChecked;
    private bool _legalAgreementAccepted;

    private static readonly TimeSpan CacheLifetime = TimeSpan.FromMinutes(1);
    private (DateTime At, IReadOnlyList<object> Items)? _subscribedCache;
    private (DateTime At, IReadOnlyList<object> Items)? _publishedCache;

    public bool IsInitialized => _initialized;
    public string Status => _status;

    public SteamService() => Initialize();

    public object GetStatus()
    {
        var gameInstalled = false;
        var gamePath = "";
        // Ask Steam where the game is installed.
        if (_initialized && SteamApps.BIsAppInstalled(new AppId_t(GameAppId))
            && SteamApps.GetAppInstallDir(new AppId_t(GameAppId), out string folder, 4096) > 0
            && Directory.Exists(folder))
        {
            gameInstalled = true;
            gamePath = folder;
        }

        // Whether the Steam desktop client itself is reachable, independent of whether our
        // own Steamworks session for this AppID is up: the Settings page needs both answers.
        bool steamRunning;
        try { steamRunning = SteamAPI.IsSteamRunning(); }
        catch (DllNotFoundException) { steamRunning = false; }

        var legalAgreementStatus = !_legalAgreementChecked ? "unknown"
            : _legalAgreementAccepted ? "accepted" : "required";

        return new {
            initialized = _initialized, status = _status, message = _message,
            personaName = _personaName, steamId = _steamId.ToString(), appId = GameAppId,
            gameInstalled, gamePath, steamRunning, legalAgreementStatus
        };
    }

    public object Initialize()
    {
        if (_initialized && _status == "connected") return GetStatus();
        try
        {
            var appIdPath = Path.Combine(AppContext.BaseDirectory, "steam_appid.txt");
            if (!File.Exists(appIdPath)) File.WriteAllText(appIdPath, GameAppId.ToString());

            if (!_initialized)
            {
                var init = SteamAPI.InitEx(out string steamError);
                if (init != ESteamAPIInitResult.k_ESteamAPIInitResult_OK)
                {
                    // Steam is running but refuses the game: usually the account does not own it.
                    _status = init == ESteamAPIInitResult.k_ESteamAPIInitResult_FailedGeneric && SteamAPI.IsSteamRunning()
                        ? "license_unverified" : "unavailable";
                    _message = $"Steamworks initialization failed: {steamError}";
                    return GetStatus();
                }
            }

            _initialized = true;
            SteamAPI.RunCallbacks();
            uint currentApp = SteamUtils.GetAppID().m_AppId;
            if (currentApp != GameAppId)
            {
                _status = "wrong_app";
                _message = $"Steamworks AppID mismatch: running {currentApp}, expected {GameAppId}.";
                return GetStatus();
            }
            if (!SteamUser.BLoggedOn())
            {
                _status = "not_logged_in";
                _message = "Steam is initialized, but no Steam user is logged in.";
                return GetStatus();
            }

            if (!SteamApps.BIsSubscribedApp(new AppId_t(GameAppId)))
            {
                _status = "no_license";
                _message = "This Steam account does not own DataCenter Tycoon.";
                return GetStatus();
            }

            _personaName = SteamFriends.GetPersonaName();
            _steamId = SteamUser.GetSteamID().m_SteamID;
            _status = "connected";
            _message = $"Connected to Steam as {_personaName}.";
        }
        catch (DllNotFoundException ex)
        {
            _status = "native_library_missing";
            _message = $"Steamworks native library missing: {ex.Message}";
        }
        catch (Exception ex)
        {
            _status = "initialization_failed";
            _message = ex.Message;
        }
        return GetStatus();
    }

    public IReadOnlyList<object> GetSubscribedItems(bool force = false)
    {
        EnsureConnected();
        if (!force && _subscribedCache is { } cache && DateTime.UtcNow - cache.At < CacheLifetime) return cache.Items;
        var items = LoadSubscribedItems();
        _subscribedCache = (DateTime.UtcNow, items);
        return items;
    }

    public IReadOnlyList<object> GetPublishedItems(bool force = false)
    {
        EnsureConnected();
        if (!force && _publishedCache is { } cache && DateTime.UtcNow - cache.At < CacheLifetime) return cache.Items;
        var items = LoadPublishedItems();
        _publishedCache = (DateTime.UtcNow, items);
        return items;
    }

    private IReadOnlyList<object> LoadSubscribedItems()
    {
        uint count = SteamUGC.GetNumSubscribedItems();
        if (count == 0) return Array.Empty<object>();
        var ids = new PublishedFileId_t[(int)count];
        uint received = SteamUGC.GetSubscribedItems(ids, count);
        return ids.Take((int)received).Chunk(50).SelectMany(batch => QueryDetails(batch)).ToArray();
    }

    private IReadOnlyList<object> LoadPublishedItems()
    {
        var all = new List<object>();
        for (uint page = 1; page <= 100; page++)
        {
            var query = SteamUGC.CreateQueryUserUGCRequest(
                SteamUser.GetSteamID().GetAccountID(),
                EUserUGCList.k_EUserUGCList_Published,
                EUGCMatchingUGCType.k_EUGCMatchingUGCType_Items,
                EUserUGCListSortOrder.k_EUserUGCListSortOrder_TitleAsc,
                new AppId_t(GameAppId), new AppId_t(GameAppId), page);

            if (query == UGCQueryHandle_t.Invalid)
                throw new InvalidOperationException($"Steam could not create the published-items query (page {page}).");
            uint returned = 0;
            try
            {
                var result = AwaitQueryCall(SteamUGC.SendQueryUGCRequest(query));
                if (result.m_eResult != EResult.k_EResultOK)
                    throw new InvalidOperationException($"Workshop query failed: {result.m_eResult}.");
                returned = result.m_unNumResultsReturned;
                for (uint i = 0; i < returned; i++)
                    if (SteamUGC.GetQueryUGCResult(query, i, out var details))
                        all.Add(ToItem(query, i, details));
            }
            finally { SteamUGC.ReleaseQueryUGCRequest(query); }

            if (returned < 50) break;
        }
        return all;
    }

    public object Publish(string folder, string title, string description, string category,
        string visibility, string changeNote, ulong existingWorkshopId, string? previewPath)
    {
        EnsureConnected();
        if (!Directory.Exists(folder)) throw new DirectoryNotFoundException("The selected mod folder does not exist.");
        if (string.IsNullOrWhiteSpace(title)) throw new InvalidOperationException("A Workshop title is required.");

        ulong itemId = existingWorkshopId;
        bool created = false;
        if (itemId != 0)
        {
            // One query for this item instead of listing every published item.
            var owned = QueryDetails(new[] { new PublishedFileId_t(itemId) }).Any(item =>
                item.GetType().GetProperty("ownerSteamId")?.GetValue(item)?.ToString() == _steamId.ToString());
            if (!owned)
                throw new InvalidOperationException("The selected Workshop item is not published by the connected Steam account.");
        }
        if (itemId == 0)
        {
            var createdResult = AwaitCreateCall(SteamUGC.CreateItem(new AppId_t(GameAppId), EWorkshopFileType.k_EWorkshopFileTypeCommunity));
            if (createdResult.m_eResult != EResult.k_EResultOK)
                throw new InvalidOperationException($"Steam could not create the Workshop item: {createdResult.m_eResult}.");
            itemId = createdResult.m_nPublishedFileId.m_PublishedFileId;
            created = true;
            PersistWorkshopId(folder, itemId); // Kept even if the upload below fails.
        }

        _publishedCache = null;
        _subscribedCache = null;

        var update = SteamUGC.StartItemUpdate(new AppId_t(GameAppId), new PublishedFileId_t(itemId));
        if (update == UGCUpdateHandle_t.Invalid) throw new InvalidOperationException("Steam could not start the item update.");

        var stagingFolder = CreateContentStagingFolder(folder);
        SubmitItemUpdateResult_t submitted;
        try
        {
            // The language must be chosen before the title and description are set.
            SteamUGC.SetItemUpdateLanguage(update, "english");
            if (!SteamUGC.SetItemTitle(update, title)) throw new InvalidOperationException("Steam rejected the title.");
            // On update, an empty field keeps the description already on the Workshop.
            if ((created || !string.IsNullOrWhiteSpace(description)) &&
                !SteamUGC.SetItemDescription(update, description ?? "")) throw new InvalidOperationException("Steam rejected the description.");
            if (!SteamUGC.SetItemContent(update, stagingFolder)) throw new InvalidOperationException("Steam rejected the staged mod content.");
            if (!string.IsNullOrWhiteSpace(previewPath) && File.Exists(previewPath) &&
                !SteamUGC.SetItemPreview(update, previewPath))
                throw new InvalidOperationException("Steam rejected the preview image.");

            var visibilityValue = (visibility ?? "Public").Trim().ToLowerInvariant() switch
            {
                "private" => ERemoteStoragePublishedFileVisibility.k_ERemoteStoragePublishedFileVisibilityPrivate,
                "friends only" or "friendsonly" => ERemoteStoragePublishedFileVisibility.k_ERemoteStoragePublishedFileVisibilityFriendsOnly,
                "unlisted" => ERemoteStoragePublishedFileVisibility.k_ERemoteStoragePublishedFileVisibilityUnlisted,
                _ => ERemoteStoragePublishedFileVisibility.k_ERemoteStoragePublishedFileVisibilityPublic
            };
            if (!SteamUGC.SetItemVisibility(update, visibilityValue))
                throw new InvalidOperationException("Steam rejected the visibility setting.");
            if (!string.IsNullOrWhiteSpace(category) && !SteamUGC.SetItemTags(update, new[] { category }))
                throw new InvalidOperationException("Steam rejected the Workshop tag.");

            submitted = AwaitSubmitCall(SteamUGC.SubmitItemUpdate(update, changeNote ?? ""));
        }
        finally
        {
            try { Directory.Delete(stagingFolder, true); } catch { }
        }
        if (submitted.m_eResult != EResult.k_EResultOK)
            throw new InvalidOperationException($"Workshop upload failed: {submitted.m_eResult}.");
        if (!created) PersistWorkshopId(folder, itemId);

        // Steam only ever reports the legal agreement state through this response:
        // remember it so the Settings diagnostics reflect it until the next publish.
        _legalAgreementChecked = true;
        _legalAgreementAccepted = !submitted.m_bUserNeedsToAcceptWorkshopLegalAgreement;

        return new {
            success = true, created, workshopId = itemId.ToString(),
            legalAgreementRequired = submitted.m_bUserNeedsToAcceptWorkshopLegalAgreement,
            legalAgreementUrl = submitted.m_bUserNeedsToAcceptWorkshopLegalAgreement
                ? "https://steamcommunity.com/sharedfiles/workshoplegalagreement" : null,
            message = submitted.m_bUserNeedsToAcceptWorkshopLegalAgreement
                ? "Upload complete. Accept the Workshop legal agreement to make the item visible."
                : created ? "Workshop item created and uploaded." : "Workshop item updated."
        };
    }

    private IReadOnlyList<object> QueryDetails(PublishedFileId_t[] ids)
    {
        if (ids.Length == 0) return Array.Empty<object>();
        var query = SteamUGC.CreateQueryUGCDetailsRequest(ids, (uint)ids.Length);
        if (query == UGCQueryHandle_t.Invalid) throw new InvalidOperationException("Steam could not query item details.");
        try
        {
            var result = AwaitQueryCall(SteamUGC.SendQueryUGCRequest(query));
            if (result.m_eResult != EResult.k_EResultOK)
                throw new InvalidOperationException($"Workshop details query failed: {result.m_eResult}.");
            var items = new List<object>();
            for (uint i = 0; i < result.m_unNumResultsReturned; i++)
                if (SteamUGC.GetQueryUGCResult(query, i, out var details)) items.Add(ToItem(query, i, details));
            return items;
        }
        finally { SteamUGC.ReleaseQueryUGCRequest(query); }
    }

    // The preview URL is only readable while the query handle is still open.
    private static object ToItem(UGCQueryHandle_t query, uint index, SteamUGCDetails_t d) => new {
        workshopId = d.m_nPublishedFileId.m_PublishedFileId.ToString(),
        title = d.m_rgchTitle, description = d.m_rgchDescription,
        ownerSteamId = d.m_ulSteamIDOwner.ToString(), previewUrl = SteamUGC.GetQueryUGCPreviewURL(query, index, out string url, 1024) ? url : "",
        visibility = d.m_eVisibility.ToString(), tags = d.m_rgchTags, votesUp = d.m_unVotesUp, votesDown = d.m_unVotesDown,
        updatedAt = d.m_rtimeUpdated
    };

    private CreateItemResult_t AwaitCreateCall(SteamAPICall_t call)
    {
        if (call == SteamAPICall_t.Invalid) throw new InvalidOperationException("Steam returned an invalid create-item call.");
        var completion = new TaskCompletionSource<CreateItemResult_t>(TaskCreationOptions.RunContinuationsAsynchronously);
        _createResult = CallResult<CreateItemResult_t>.Create((result, ioFailure) =>
        {
            if (ioFailure) completion.TrySetException(new IOException("Steam reported an I/O failure."));
            else completion.TrySetResult(result);
        });
        _createResult.Set(call);
        return PumpUntil(completion.Task);
    }

    private SubmitItemUpdateResult_t AwaitSubmitCall(SteamAPICall_t call)
    {
        if (call == SteamAPICall_t.Invalid) throw new InvalidOperationException("Steam returned an invalid submit-item call.");
        var completion = new TaskCompletionSource<SubmitItemUpdateResult_t>(TaskCreationOptions.RunContinuationsAsynchronously);
        _submitResult = CallResult<SubmitItemUpdateResult_t>.Create((result, ioFailure) =>
        {
            if (ioFailure) completion.TrySetException(new IOException("Steam reported an I/O failure."));
            else completion.TrySetResult(result);
        });
        _submitResult.Set(call);
        return PumpUntil(completion.Task);
    }

    private SteamUGCQueryCompleted_t AwaitQueryCall(SteamAPICall_t call)
    {
        if (call == SteamAPICall_t.Invalid) throw new InvalidOperationException("Steam returned an invalid Workshop query call.");
        var completion = new TaskCompletionSource<SteamUGCQueryCompleted_t>(TaskCreationOptions.RunContinuationsAsynchronously);
        _queryResult = CallResult<SteamUGCQueryCompleted_t>.Create((result, ioFailure) =>
        {
            if (ioFailure) completion.TrySetException(new IOException("Steam reported an I/O failure."));
            else completion.TrySetResult(result);
        });
        _queryResult.Set(call);
        return PumpUntil(completion.Task);
    }

    private static T PumpUntil<T>(Task<T> completion)
    {
        var timer = Stopwatch.StartNew();
        while (!completion.IsCompleted && timer.Elapsed < TimeSpan.FromMinutes(10))
        {
            SteamAPI.RunCallbacks();
            Thread.Sleep(15);
        }
        if (!completion.IsCompleted) throw new TimeoutException("Steam Workshop operation timed out after 10 minutes.");
        return completion.GetAwaiter().GetResult();
    }

    private static string CreateContentStagingFolder(string sourceFolder)
    {
        var staging = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "DCTPublisher", "staging", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(staging);
        var allowed = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            ".json", ".txt", ".md", ".png", ".jpg", ".uplugin", ".pak", ".utoc", ".ucas", ".wav", ".ogg"
        };

        try
        {
            foreach (var source in Directory.EnumerateFiles(sourceFolder, "*", SearchOption.AllDirectories))
            {
                var info = new FileInfo(source);
                if ((info.Attributes & FileAttributes.ReparsePoint) != 0) continue;
                var name = info.Name;
                if (name.Equals(".DS_Store", StringComparison.OrdinalIgnoreCase)
                    || name.Equals("Thumbs.db", StringComparison.OrdinalIgnoreCase)
                    || name.Equals("desktop.ini", StringComparison.OrdinalIgnoreCase)
                    || source.Split(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar)
                        .Any(part => part.Equals("__MACOSX", StringComparison.OrdinalIgnoreCase)))
                    continue;
                if (!allowed.Contains(info.Extension)) continue;

                var relative = Path.GetRelativePath(sourceFolder, source);
                var destination = Path.Combine(staging, relative);
                Directory.CreateDirectory(Path.GetDirectoryName(destination)!);
                File.Copy(source, destination, true);
            }
            return staging;
        }
        catch
        {
            try { Directory.Delete(staging, true); } catch { }
            throw;
        }
    }

    private static void PersistWorkshopId(string folder, ulong itemId)
    {
        var manifest = Path.Combine(folder, "mod.json");
        if (!File.Exists(manifest)) return;
        try
        {
            var node = System.Text.Json.Nodes.JsonNode.Parse(File.ReadAllText(manifest),
                documentOptions: new System.Text.Json.JsonDocumentOptions
                {
                    AllowTrailingCommas = true,
                    CommentHandling = System.Text.Json.JsonCommentHandling.Skip
                }) as System.Text.Json.Nodes.JsonObject ?? new System.Text.Json.Nodes.JsonObject();
            node["workshop_id"] = itemId;
            File.WriteAllText(manifest, node.ToJsonString(new System.Text.Json.JsonSerializerOptions
            {
                WriteIndented = true,
                Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
            }));
        }
        catch
        {
            // The caller still receives the created ID in the final response if upload succeeds.
        }
    }

    private void EnsureConnected()
    {
        if (_status == "connected" && !SteamApps.BIsSubscribedApp(new AppId_t(GameAppId)))
        {
            _status = "no_license";
            _message = "This Steam account does not own DataCenter Tycoon.";
        }
        if (!_initialized || _status != "connected")
            throw new InvalidOperationException(_message + " Start Steam, sign in, then restart DCTPublisher.");
    }

    public void Dispose()
    {
        if (!_initialized) return;
        try { SteamAPI.RunCallbacks(); SteamAPI.Shutdown(); } catch { }
        _initialized = false;
        _status = "shutdown";
        _message = "Steamworks shut down.";
    }
}
