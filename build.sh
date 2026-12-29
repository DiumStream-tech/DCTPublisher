
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

APP_OUTPUT="src/App/bin/Release/net10.0"
DIST_DIR="dist"
PACKAGE=false

if [[ $# -gt 1 ]]; then
  echo "Usage: $0 [--package]" >&2
  exit 1
fi

if [[ $# -eq 1 ]]; then
  if [[ "$1" == "--package" ]]; then
    PACKAGE=true
  else
    echo "Unknown argument: $1" >&2
    echo "Usage: $0 [--package]" >&2
    exit 1
  fi
fi

mkdir -p "$APP_OUTPUT"

echo "Restoring DCTPublisher..."
dotnet restore DCTPublisher.sln

echo "Building DCTPublisher..."
dotnet build DCTPublisher.sln -c Release --no-restore

case "$(uname -s)" in
  Linux)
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

if [[ "$PACKAGE" == true ]]; then
  if [[ "$(uname -s)" != "Linux" ]]; then
    echo "ERROR: Packaging is currently supported only on Linux." >&2
    exit 1
  fi

  mkdir -p "$DIST_DIR"

  ARCHIVE="$DIST_DIR/DCTPublisher-linux-x64.zip"

  rm -f "$ARCHIVE"

  echo "Creating DCTPublisher archive..."

  (
    cd "$APP_OUTPUT"
    zip -qr "$OLDPWD/$ARCHIVE" .
  )

  if [[ ! -s "$ARCHIVE" ]]; then
    echo "ERROR: Archive creation failed." >&2
    exit 1
  fi

  echo "Package created: $ARCHIVE"
fi

echo "Build completed successfully."
