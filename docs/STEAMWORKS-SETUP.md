# Steamworks setup for DCTPublisher

DCTPublisher uses Steamworks.NET with DataCenter Tycoon AppID `5458740`.

## Local machine

1. Install the Steam desktop client and sign in with the account that will publish the mods.
2. Linux and Windows need no SDK. On macOS, set `STEAMWORKS_SDK` to the Steamworks SDK root.
3. Run `./build.sh` (Linux) or `build.ps1` (Windows). The build copies the Steam runtime from `native/` beside the executable.
4. Start Steam before launching DCTPublisher.

For local standalone runs, DCTPublisher writes `steam_appid.txt` containing `5458740` beside the executable. Do not ship a development `steam_appid.txt` as a substitute for the proper Steam launch context.

## Steamworks partner configuration

The owner/administrator of DataCenter Tycoon must verify the app's Community/Workshop configuration and ensure that:

- Steam Workshop is enabled for AppID `5458740`.
- The configured item type permits community-created content.
- The allowed Workshop tags include the categories used by DCTPublisher (`Tweaks`, `Content`, `Machines`, `Decor`, `Cosmetics`, `Systems`, `Layouts`, `Translation`, `QoL`).
- The publishing Steam account has the required app/developer permissions and access to the app.
- The Steam Workshop legal agreement has been accepted when Steam requests it.

DCTPublisher does not contain a publisher key and cannot bypass Steam account permissions or partner-side configuration.

## First publication test

1. Use a small test mod folder with a valid `mod.json`.
2. Publish with **Private** visibility first.
3. Confirm that Steam returns a Workshop item ID and that `workshop_id` is written to `mod.json`.
4. Check the item in Steamworks/Steam Community.
5. Test updating that same item from **My Mods** / **Update existing mod**.
6. Only switch to Public after confirming the content and visibility settings.

## Supported workflow

- Load the connected account's DataCenter Tycoon subscriptions.
- Load Workshop items published by the connected account.
- Create a new community Workshop item.
- Update an item after checking that it belongs to the connected account.
- Upload a sanitized copy of the mod folder, preserving relative paths and excluding unsupported extensions and common OS noise.
- Set title, description, visibility, category tag, preview image, and change note.
- Save the returned Workshop ID into `mod.json`.

## Current implementation caveat

Workshop calls are currently awaited synchronously while Steam callbacks are pumped. The window can appear unresponsive during a long upload, and a live progress bar/cancellation workflow is not yet implemented. A successful compile and a private test upload on a Steamworks-authorized account are still required before treating the build as production-ready.
