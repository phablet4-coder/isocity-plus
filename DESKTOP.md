# Windows and Mac installers

The desktop app is the same game in its own window, built with [Tauri](https://tauri.app). It works offline, and cities are saved on the player's computer.

## About updates

- The game asks on first launch whether it may check GitHub for new versions. It doesn't connect unless the player says yes.
- Players can turn it off any time in Settings.
- Nothing installs without the player's OK.
- Checking means GitHub sees the player's IP address. Nothing about them or their city is sent.

## One-time setup: update keys

Updates are signed, so the app only installs files that came from you. You make the key pair once, on your own computer (needs Node.js). Do it outside the game's folder.

```bash
npx @tauri-apps/cli@2 signer generate -w isocity-plus.key
```

Then in the repository on GitHub, go to **Settings, Secrets and variables, Actions**:

| Where | Name | What goes in it |
|---|---|---|
| Secrets | `TAURI_SIGNING_PRIVATE_KEY` | everything in `isocity-plus.key` |
| Secrets | `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | the password you chose |
| Variables | `TAURI_UPDATER_PUBKEY` | everything in `isocity-plus.key.pub` |

Back up the private key and password somewhere safe, and never commit or share them. If you lose them, people who already installed the game can't get updates.

## Making a release

1. Set the new number in `package.json` (`"version"`), then commit and push.
2. On GitHub, open **Actions, Desktop installers, Run workflow**.
3. When it finishes, open **Releases**. There's a draft with both installers.
4. Download and try them.
5. Press **Publish release**. Only published releases reach players as updates.

## Installers aren't signed

- **Windows** may say "unknown publisher". Choose **More info**, then **Run anyway**.
- **macOS** blocks the first launch. Open **System Settings, Privacy & Security**, then **Open Anyway**.

Signing with Apple and Microsoft removes these warnings, and costs money.

## Building on your own computer

You need Node 20.9+, [Rust and the Tauri prerequisites](https://tauri.app/start/prerequisites/).

```bash
npm ci
```

```bash
npm run tauri dev
```

```bash
npm run tauri build
```

Local builds don't check for updates.

Don't change `identifier` in `src-tauri/tauri.conf.json` after people have installed the game. Their saved cities are filed under it.
