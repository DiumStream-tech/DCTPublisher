#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
./build.sh

# Menu entry with the application logo (KDE on Wayland takes the icon from it).
app="$PWD/src/App/bin/Release/net10.0"
shortcuts="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
mkdir -p "$shortcuts"
cat > "$shortcuts/DCTPublisher.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=DCTPublisher
Comment=Steam Workshop manager for DataCenter Tycoon
Exec="$app/DCTPublisher"
Icon=$app/wwwroot/img/logo.png
Categories=Utility;
StartupWMClass=DCTPublisher
Terminal=false
EOF

dotnet run --no-build --configuration Release --project src/App/DCTPublisher.csproj
