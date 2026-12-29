# Steamworks native runtime

On Linux, the only source is `native/linux-x64/libsteam_api.so`. Neither the
build nor the scripts search Steam folders or download anything.

Windows and macOS still use `STEAMWORKS_SDK` (see `build.sh`).

## Bundled Linux x86-64 runtime

`linux-x64/libsteam_api.so` comes from the official Steamworks.NET 2025.165.0
standalone release (same version as the DLLs in `lib/Steamworks.NET/`):
https://github.com/rlabrecque/Steamworks.NET/releases/tag/2025.165.0

`DCTPublisher.csproj` copies it beside the executable on every Linux build.
When upgrading Steamworks.NET, replace this file and the DLLs together, from
the same release. It is Valve's proprietary library: check the Steamworks
SDK terms before redistributing it.
