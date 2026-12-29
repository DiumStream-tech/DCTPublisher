# DCTPublisher

Steam Workshop manager for **DataCenter Tycoon** (AppID `5458740`) on Linux and Windows.
The interface is HTML/CSS/JavaScript hosted in Photino.NET; the logic is C# / .NET 10.

## Features

- Browse your subscriptions and your published mods, with their preview images.
- Publish a new mod or update one you own.
- Automatic game detection and license check.
- Updates from GitHub releases.
- Dark and light themes, English and French.

## Requirements

- Linux x86-64 with WebKitGTK 4.1, or Windows 10/11 x64 with the
  [WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/).
- Steam running and signed in with an account that owns DataCenter Tycoon.
- .NET 10 (SDK to build from source, runtime to run a release).

## Build and run

Linux:

```bash
./run.sh
```

`run.sh` also adds DCTPublisher and its logo to the application menu.

Windows (double-click or run from a terminal):

```bat
run.bat
```

## Publishing a mod

- The mod folder must contain `mod.json` and be smaller than 2 GB.
- Allowed files: `json`, `txt`, `md`, `png`, `jpg`, `uplugin`, `pak`, `utoc`, `ucas`, `wav`, `ogg`.
- `preview.png` or `preview.jpg` must be smaller than 1 MB.
- Try a new mod with **Private** visibility first.

See [docs/STEAMWORKS-SETUP.md](docs/STEAMWORKS-SETUP.md) for the Steamworks configuration.

## Releases

`.github/workflows/Release.yml` publishes releases automatically:

1. Raise `<Version>` in `src/App/DCTPublisher.csproj`.
2. Add a `## [X.Y.Z]` section to [CHANGELOGS.md](CHANGELOGS.md).
3. Push to `main`.
4. In **Actions > Release > Run workflow**, enter the tag `vX.Y.Z`.

## License

All rights reserved. See [LICENSE](LICENSE).
