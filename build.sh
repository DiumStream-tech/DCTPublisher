\
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

APP_OUTPUT="src/App/bin/Release/net10.0"
mkdir -p "$APP_OUTPUT"

dotnet restore DCTPublisher.sln
dotnet build DCTPublisher.sln -c Release

case "$(uname -s)" in
  Linux)
    # DCTPublisher.csproj copies native/linux-x64/libsteam_api.so during the build.
    if [[ ! -s "$APP_OUTPUT/libsteam_api.so" ]]; then
      echo "ERROR: $APP_OUTPUT/libsteam_api.so is missing. Check native/linux-x64/libsteam_api.so." >&2
      exit 1
    fi
    ;;
  Darwin)
    if [[ -n "${STEAMWORKS_SDK:-}" && -f "$STEAMWORKS_SDK/redistributable_bin/osx/libsteam_api.dylib" ]]; then
      cp "$STEAMWORKS_SDK/redistributable_bin/osx/libsteam_api.dylib" "$APP_OUTPUT/"
    else
      echo "WARNING: Set STEAMWORKS_SDK to install the macOS Steamworks runtime."
    fi
    ;;
  MINGW*|MSYS*|CYGWIN*)
    if [[ -n "${STEAMWORKS_SDK:-}" && -f "$STEAMWORKS_SDK/redistributable_bin/win64/steam_api64.dll" ]]; then
      cp "$STEAMWORKS_SDK/redistributable_bin/win64/steam_api64.dll" "$APP_OUTPUT/"
    else
      echo "WARNING: Set STEAMWORKS_SDK to install the Windows Steamworks runtime."
    fi
    ;;
esac
