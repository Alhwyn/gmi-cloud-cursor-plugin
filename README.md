# GMI Cloud for Cursor

An unofficial plugin for [GMI Cloud](https://www.gmicloud.ai). Use it to discover models, request text completions, and submit or check image and video jobs from Cursor or Grok Bot.

## Install locally

Install Git and Node.js 20 or later with `npx` on PATH. The MCP server is bundled, and the plugin uses `npx` to fetch it from this repository's default branch on GitHub. The first launch needs network access. On macOS or Linux, clone the repository directly into Cursor’s local plugins directory:

```sh
mkdir -p "$HOME/.cursor/plugins/local"
git clone https://github.com/Alhwyn/gmi-cloud-cursor-plugin.git "$HOME/.cursor/plugins/local/gmi-cloud"
```

On Windows, use PowerShell:

```powershell
$plugins = Join-Path $env:USERPROFILE ".cursor/plugins/local"
New-Item -ItemType Directory -Force $plugins | Out-Null
git clone https://github.com/Alhwyn/gmi-cloud-cursor-plugin.git (Join-Path $plugins "gmi-cloud")
```

Restart Cursor and open a trusted workspace. Check that **GMI Cloud Inference (Unofficial)** appears in the installed plugins and that the **gmi-cloud** MCP server lists six tools. Tool discovery works without a GMI Cloud account; calling any of the tools requires a key.

To call the API, set `GMI_CLOUD_API_KEY` in your shell environment or secret manager, fully quit Cursor, and launch `cursor .` from that environment. Keep the key out of the repository and chat. To update the plugin, run `git pull --ff-only` in the cloned directory and restart Cursor. To uninstall, remove that clone and restart Cursor.

## Use with Grok Bot

The repository is packaged as a Grok Bot **app** (one MCP server and two skills), not a bot template. Its launch command fetches the standalone server with `npx`; it does not need a Cursor installation or a plugin directory on the Bot's machine. Supply `GMI_CLOUD_API_KEY` as a private environment variable in the MCP setup, not in the directory submission or a public message. Keep approval enabled for paid inference and media submissions.

To list the app, sign in on the [Grok Bot Directory submission page](https://grok-bot.directory/submit?kind=app), paste this repository's GitHub URL, confirm the preview shows the MCP server and both skills, and submit it for review. Once the listing is approved, users can install it from that listing.

## Usage

Ask “Which GMI Cloud media models are available?” to browse the catalog. Before generating media, inspect the selected model’s schema and confirm the model and parameters. Chat and media generation can spend credits. A timed-out submission can still be billed, so save the request ID when available and check its status before submitting another job.

| Tool | Behavior |
| --- | --- |
| `gmi_list_models` | List LLM models |
| `gmi_chat_completion` | Non-streaming text chat (`model`, nonempty `messages`, optional `max_tokens`, `temperature`) |
| `gmi_list_media_models` | List request-queue models |
| `gmi_get_media_model` | Retrieve a media model's parameter schema |
| `gmi_submit_media` | Submit `{model, payload}`; return request ID/status |
| `gmi_check_media` | Retrieve one request's status and outcome artifact links |

The `integrate-inference` and `pick-model` skills cover server-side integration and model selection. The `gmi-cloud` rule covers API keys, model discovery, and queue handling.

The MCP server uses the [OpenAI-compatible chat API](https://docs.gmicloud.ai/inference-engine/api-reference/llm-api-reference) and [media request queue](https://docs.gmicloud.ai/inference-engine/api-reference/video-api-reference). Each tool makes one request with a 120-second timeout. Media tools return job status and artifact links. They leave polling and downloading to the caller.

## Development

Use Bun 1.4.5 to reproduce the committed Node.js bundle.

```sh
bun install --frozen-lockfile
bun test
bun run build
node scripts/smoke.mjs
```

The tests mock GMI Cloud and check the committed bundle against the source. After changing the server or dependencies, commit the rebuilt `bundle/server.mjs`. The smoke test also runs from a fresh clone with only Node.js installed.

### Paid integration test

With `GMI_CLOUD_API_KEY` set, `bun run live` makes one short chat request, submits one image and one four-second video, and polls each job for up to ten minutes. Check current model pricing before running it. A local timeout leaves the upstream job running. The output can contain private artifact URLs.
