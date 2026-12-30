using Photino.NET;
using DCTPublisher.Core.Services;
using DCTPublisher.Core.Localization;
using DCTPublisher.Core.Settings;
using DCTPublisher.Core.Steam;
using DCTPublisher.Core.Updates;
using DCTPublisher.Core.Workshop;

namespace DCTPublisher;

internal static class Program
{
    [STAThread]
    private static void Main(string[] args)
    {
        Environment.CurrentDirectory = AppContext.BaseDirectory;
        var settings = new SettingsService();
        var workshop = new WorkshopService();
        var steam = new SteamService();
        var bridge = new AppBridge(settings, workshop, steam, new UpdateService(), new LocalizationService());

        var uiPath = Path.Combine(AppContext.BaseDirectory, "ui", "index.html");
        if (!File.Exists(uiPath))
            throw new FileNotFoundException("DCTPublisher UI files were not found.", uiPath);

        var window = new PhotinoWindow()
            .SetTitle("DCTPublisher")
            .SetUseOsDefaultSize(false)
            .SetSize(1440, 920)
            // End users get no browser menu, developer tools or native logs.
            .SetContextMenuEnabled(false)
            .SetDevToolsEnabled(false)
            .SetLogVerbosity(0)
            .SetIconFile(Path.Combine(AppContext.BaseDirectory, "ui", "img",
                OperatingSystem.IsWindows() ? "logo.ico" : "logo.png"))
            .Load(uiPath);

        // Steam calls and folder pickers can take a while: keep them off the UI thread,
        // one at a time.
        var gate = new SemaphoreSlim(1, 1);
        window.RegisterWebMessageReceivedHandler((sender, message) =>
        {
            if (sender is not PhotinoWindow photino) return;
            _ = Task.Run(async () =>
            {
                try
                {
                    string response;
                    if (AppBridge.IsIndependent(message))
                        response = bridge.Handle(message);
                    else
                    {
                        await gate.WaitAsync();
                        try { response = bridge.Handle(message); }
                        finally { gate.Release(); }
                    }
                    photino.SendWebMessage(response);
                    if (bridge.RestartPending) photino.Invoke(photino.Close);
                }
                catch (Exception ex) { Console.Error.WriteLine(ex); }
            });
        });

        window.WaitForClose();
        if (gate.Wait(TimeSpan.FromSeconds(5))) steam.Dispose();
    }
}
