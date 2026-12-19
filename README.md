# DataForTok TikTok MCP server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-datafortok-tiktok-mcp-c8ecc2a7/badge.svg)](https://www.tensorblock.co/mcp/servers/github-datafortok-tiktok-mcp-c8ecc2a7)

[![DataForTok/tiktok-mcp MCP server](https://glama.ai/mcp/servers/DataForTok/tiktok-mcp/badges/score.svg)](https://glama.ai/mcp/servers/DataForTok/tiktok-mcp)

[DataForTok](https://datafortok.com) is a TikTok data API with a remote [Model Context Protocol](https://modelcontextprotocol.io) server that gives AI agents public TikTok profiles and videos as JSON, with no TikTok login. This repository is `@datafortok/mcp`, a small stdio bridge to that remote server for MCP clients that can only start local servers.

## Remote server (preferred)

```
https://api.datafortok.com/mcp
```

Streamable HTTP. If your client supports remote MCP servers, connect to this URL directly and skip the bridge. Two ways to authenticate:

- **OAuth 2.1**: add the URL and sign in when the client asks. Used by Claude.ai, Claude Desktop connectors, ChatGPT and other clients that cannot send a header.
- **API key**: send `Authorization: Bearer <your API key>`. Create a key at https://datafortok.com/signup (Dashboard > API keys). A `sk_live_` key returns real data and spends credits; a `sk_test_` key returns sample data for free.

The server is listed in the official MCP registry as `com.datafortok/tiktok`.

## Stdio bridge

`npx -y @datafortok/mcp` starts a local stdio server that connects to the remote server with your API key and forwards `tools/list` and `tools/call` to it unchanged. The tools, their results and their cost are exactly the remote server's.

| Variable | Required | Default |
|---|---|---|
| `DATAFORTOK_API_KEY` | yes | none; the bridge exits with an error if it is missing |
| `DATAFORTOK_MCP_URL` | no | `https://api.datafortok.com/mcp` |

The bridge never prints or logs the key. Requires Node.js 20 or later.

## Setup

Keep the key in an environment variable or your client's secret prompt rather than in a config file you might commit.

### Claude Desktop

Remote: open Settings > Connectors, add a custom connector with the URL `https://api.datafortok.com/mcp`, leave the client ID and secret empty, and sign in.

Stdio bridge, in `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "datafortok": {
      "command": "npx",
      "args": ["-y", "@datafortok/mcp"],
      "env": { "DATAFORTOK_API_KEY": "sk_live_..." }
    }
  }
}
```

### Claude Code

Remote with an API key:

```bash
claude mcp add --transport http datafortok https://api.datafortok.com/mcp \
  --header "Authorization: Bearer $DATAFORTOK_API_KEY"
```

Remote with OAuth: run the same command without `--header`, then `/mcp` in a session to sign in.

Stdio bridge:

```bash
claude mcp add datafortok --env DATAFORTOK_API_KEY=$DATAFORTOK_API_KEY -- npx -y @datafortok/mcp
```

### Cursor

`~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project). Remote:

```json
{
  "mcpServers": {
    "datafortok": {
      "url": "https://api.datafortok.com/mcp",
      "headers": { "Authorization": "Bearer ${env:DATAFORTOK_API_KEY}" }
    }
  }
}
```

Stdio bridge:

```json
{
  "mcpServers": {
    "datafortok": {
      "command": "npx",
      "args": ["-y", "@datafortok/mcp"],
      "env": { "DATAFORTOK_API_KEY": "${env:DATAFORTOK_API_KEY}" }
    }
  }
}
```

`${env:...}` is read from the environment Cursor was started from.

### VS Code

`.vscode/mcp.json`. VS Code asks for the key the first time the server starts and stores it securely. Remote:

```json
{
  "inputs": [
    { "type": "promptString", "id": "datafortok-api-key", "description": "DataForTok API key", "password": true }
  ],
  "servers": {
    "datafortok": {
      "type": "http",
      "url": "https://api.datafortok.com/mcp",
      "headers": { "Authorization": "Bearer ${input:datafortok-api-key}" }
    }
  }
}
```

Stdio bridge:

```json
{
  "inputs": [
    { "type": "promptString", "id": "datafortok-api-key", "description": "DataForTok API key", "password": true }
  ],
  "servers": {
    "datafortok": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@datafortok/mcp"],
      "env": { "DATAFORTOK_API_KEY": "${input:datafortok-api-key}" }
    }
  }
}
```

## Tools

Live with real data:

| Tool | What it does |
|---|---|
| `tiktok_profile` | Public profile of a TikTok user by username or profile URL: name, bio, avatar, follower, following, like and video counts. |
| `tiktok_video` | One public video or photo post by URL, short link or id: caption, author, play, like, comment, share and save counts, sound, hashtags, media URLs. |
| `get_job` | A job's status and results; finishes a job a scraper tool left running, and pages through long results with `offset`. Free. |
| `list_jobs` | Your jobs, newest first, filtered by status or endpoint. Free. |
| `get_account` | Credit balance, credits held by running jobs, rate limit and the key's monthly cap. Free. |

Listed by the server but **not enabled for live keys**. A live key's call is refused with `403 endpoint_not_enabled`, at no charge; a `sk_test_` key returns sample data only:

| Tool | What it does |
|---|---|
| `tiktok_comments` | Top-level comments on a public video. |
| `tiktok_search` | Public videos matching a keyword. |
| `tiktok_profile_videos` | A user's most recent public videos. |

A scraper tool waits up to 50 seconds for its job. If the job is still running, the answer carries its id, and the agent calls `get_job` with it instead of running the scraper again.

## Pricing

4 credits per profile or video, charged only when a job succeeds; the list tools (comments, search, a profile's videos) cost 1 credit per item once they are enabled. 400 free credits (100 free lookups) once you confirm your email, no card needed; credits never expire. Credit packs: https://datafortok.com/pricing.

## Glama

This server is listed on Glama: https://glama.ai/mcp/servers/DataForTok/tiktok-mcp. There you can browse its tools, check its quality score and try it in the browser with Glama's [MCP Inspector](https://glama.ai/mcp/inspector) before you install it.

## Links

- MCP server docs: https://datafortok.com/docs/mcp-server
- Connect with OAuth (Claude, ChatGPT): https://datafortok.com/docs/connect-claude-chatgpt
- Sign up: https://datafortok.com/signup
- Contact: info@datafortok.com
- Setup guide for AI agents (Cline and others): [llms-install.md](llms-install.md)

## Build from source

```bash
npm install
npm run build
DATAFORTOK_API_KEY=sk_test_... node dist/index.js
```

## License

MIT. Copyright 2026 BSI OÜ.
