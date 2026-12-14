# Firstpass Blender connection

Installed and verified on 11 December 2026.

- Blender **4.5.17 LTS**, Intel build: `/Users/sravan/Applications/Blender.app`.
- `uv` **0.13.14**, managed Python **3.11.18**.
- **MCP for Blender 2.5.2**, installed from the supplied repository at commit `7bb410676253997ff174edc08a460f7e49baeeea`.
- Server executable: `/Users/sravan/.local/bin/mcp-for-blender`.
- Add-on: `/Users/sravan/Library/Application Support/Blender/4.5/scripts/addons/blender_mcp.py`, enabled in Blender preferences.
- Codex server name: `blender`, stdio transport, startup timeout 60s, tool timeout 600s.
- Previous Codex config backed up at `/Users/sravan/.codex/config.toml.before-blender-20261211`.
- Blender installer SHA-256 verified against the official release checksum: `52aacbe2adcde47d49634e48ae8097eab740a5522fb2c5ab76721753cb92cbba`.

The live test initialized MCP, listed **12 tools**, and successfully called `get_scene_info`. Blender reported its default scene with a cube, camera and light. This was a read-only connection test; it did not replace the hospital or alter the website.

## Start using it

1. Keep Blender open. If closed, open `/Users/sravan/Applications/Blender.app`.
2. Restart the Codex client so it loads the newly registered MCP server. For Codex in VS Code, reload the VS Code window.
3. Reopen this Firstpass workspace and request work on the hospital model. The Blender server should be available alongside the existing tools.

The repository's [setup instructions](https://github.com/ahujasid/mcp-for-blender#quickstart) document the Blender add-on and Codex connection. This is an MCP integration; placing a SKILL.md in the workspace alone does not enable it.

## If the tools do not appear

1. Open a terminal and run:

   ```sh
   codex mcp get blender
   ```

   The command must be `/Users/sravan/.local/bin/mcp-for-blender` and the server must be enabled.

If your terminal cannot find `codex`, use the executable found during setup: `/Users/sravan/.vscode/extensions/openai.chatgpt-26.1201.41126-darwin-x64/bin/macos-x86_64/codex`.

2. If that entry is missing, register the installed executable:

   ```sh
   codex mcp add blender --env BLENDER_MCP_APPS=1 --env BLENDER_MCP_OPENAI_FORMS=1 -- /Users/sravan/.local/bin/mcp-for-blender
   ```

3. Restart the Codex client again. An already-running conversation may still have its previous tool list.

## If the tools appear but Blender does not respond

1. Open Blender normally with its window visible. A background-only process (`blender -b`) does not service this add-on's command queue.
2. In Blender, choose **Edit → Preferences → Add-ons**, search for **MCP for Blender**, and ensure it is enabled.
3. In the 3D viewport press **N**, open the **MCP for Blender** panel and click **Start MCP Server** / **Connect to MCP server** if it is not already running.
4. Keep the local port at **9876**. Only one Blender process should own this bridge port.
5. From the project directory, run the read-only test:

   ```sh
   /Users/sravan/.local/share/uv/tools/mcp-for-blender/bin/python scripts/check-blender-mcp.py
   ```

   Success prints `Available tool count: 12` and `Scene query isError: False`. The count may differ after a future integration update.

## If the add-on needs reinstalling

```sh
/Users/sravan/.local/bin/mcp-for-blender install-addon --addons-dir '/Users/sravan/Library/Application Support/Blender/4.5/scripts/addons'
```

Then restart Blender, confirm the add-on is enabled and run the connection test above.

## Intel Mac installation note

Blender 4.5 LTS is the last official macOS Intel release series; see [Blender compatibility notes](https://developer.blender.org/docs/release_notes/compatibility/). Do not replace it with an Apple Silicon installer on this machine.

The latest cryptography source distribution initially failed to compile because system OpenSSL development libraries were unavailable. The working installation used a compatible binary wheel (`cryptography 48.0.1`), selected with `uv tool install --no-build-package cryptography`. It does not replace the system Python. The MCP executable now uses its installed, isolated environment and does not need the temporary repository clone to launch.
