# Installing the DataForTok MCP server (guide for AI agents)

You are setting up DataForTok, a remote MCP server that returns public TikTok profiles, profile videos and videos as JSON. Nothing needs to be cloned, built or installed: connect the client to the hosted server.

## 1. Get the user's API key

Ask the user for their DataForTok API key. Do not invent one and do not continue without it.

- If they have none: they sign up at https://datafortok.com/signup (200 free credits = 100 results once the email is confirmed, no card) and create a key at https://datafortok.com/dashboard/keys.
- `sk_live_...` keys return real data and spend credits (2 credits per profile or video, 1 credit per video of a profile's video list, only when a job succeeds). `sk_test_...` keys are free and return sample data.
- Never print the key back in chat, write it to a file inside the user's project, or commit it.

## 2. Add the server

Server URL: `https://api.datafortok.com/mcp` (Streamable HTTP). Authentication: the header `Authorization: Bearer <API key>`.

### Cline

Add this entry to `cline_mcp_settings.json` (Cline > MCP Servers > Configure), keeping any servers already there:

```json
{
  "mcpServers": {
    "datafortok": {
      "type": "streamableHttp",
      "url": "https://api.datafortok.com/mcp",
      "headers": {
        "Authorization": "Bearer <API key>"
      },
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

Replace `<API key>` with the key the user gave you. Leave `autoApprove` empty: scraper tools spend credits, so the user should approve each call.

### Clients that only start local (stdio) servers

Use the stdio bridge from this repository, published on npm as `@datafortok/mcp` (Node.js 20 or later):

```json
{
  "mcpServers": {
    "datafortok": {
      "command": "npx",
      "args": ["-y", "@datafortok/mcp"],
      "env": { "DATAFORTOK_API_KEY": "<API key>" }
    }
  }
}
```

## 3. Check that it works

1. With a `sk_live_...` key the server lists six tools: `tiktok_profile`, `tiktok_profile_videos`, `tiktok_video`, `get_job`, `list_jobs`, `get_account`. With a `sk_test_...` key it lists eight: those six plus `tiktok_comments` and `tiktok_search`, which are coming soon and answer only with sample data. Every tool is read-only.
2. Call `get_account` (free). It returns the credit balance. A `401 unauthenticated` error means the key is missing or wrong.
3. Optional: call `tiktok_profile` with `{"username": "tiktok"}`. With a `sk_test_` key the answer has `mode: "test"` and holds sample data: say so to the user and do not present the numbers as real.

## Notes for using the tools

- A scraper tool waits up to 50 seconds. If it answers with a job id and `status: running`, call `get_job` with that id a few seconds later. Do not call the scraper tool again for the same input (that is a second charge).
- `results: []` with `unavailable` (`not_found` or `private`) is a finished answer, not an error, and it is free.
- `tiktok_profile_videos` returns up to `limit` videos (1–100, default 20), newest first, at 1 credit per video returned; pass the answer's `nextCursor` as `cursor` for older ones.
- An error `daily_limit_reached` (a per-account daily limit on live jobs) or `capacity_reached` lasts until midnight UTC: tell the user, follow its `nextStep`, and do not retry before then. Nothing was charged.
- Docs: https://datafortok.com/docs/mcp-server
