# Steamworks native runtime

Linux uses `native/linux-x64/libsteam_api.so` and Windows uses
`native/windows-x64/steam_api64.dll`. Neither the build nor the scripts search
Steam folders or download anything.

macOS still uses `STEAMWORKS_SDK` (see `build.sh`).

## Bundled x86-64 runtimes

`linux-x64/libsteam_api.so` and `windows-x64/steam_api64.dll` come from the official Steamworks.NET 2025.165.0
standalone release (same version as the DLLs in `lib/Steamworks.NET/`):
https://github.com/rlabrecque/Steamworks.NET/releases/tag/2025.165.0

`DCTPublisher.csproj` copies the matching one beside the executable on every
build. When upgrading Steamworks.NET, replace these files and the DLLs together,
from the same release. They are Valve's proprietary libraries: check the Steamworks
SDK terms before redistributing them.
