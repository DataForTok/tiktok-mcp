# Contributing

This repository holds `@datafortok/mcp`, the stdio bridge to the [DataForTok](https://datafortok.com) remote MCP server, and the setup instructions for MCP clients. The remote server itself (the tools, their data and their pricing) is not in this repository.

## Where to report what

- **The bridge or the setup instructions do not work**: open an [issue](https://github.com/DataForTok/tiktok-mcp/issues). Remove any API key from logs and config before you paste them.
- **A tool's answer, your account or your credits**: write to info@datafortok.com. Add the job id if you have one.
- **A security problem**: see [SECURITY.md](SECURITY.md). Do not open a public issue.

## Changing the bridge

Node.js 20 or later.

```bash
npm install
npm run build
DATAFORTOK_API_KEY=sk_test_... node dist/index.js
```

A `sk_test_` key is free and returns sample data, so it is enough for testing; create one at https://datafortok.com/signup (Dashboard > API keys). The bridge forwards requests to the remote server unchanged: it adds no tools of its own and does not alter results.

## Pull requests

- Keep a pull request to one change.
- Write commit messages as [Conventional Commits](https://www.conventionalcommits.org), for example `fix: pass the request timeout to tools/call`.
- Update README.md and llms-install.md when behaviour or setup changes.
- CI builds the bridge on Node.js 20, 22 and 24; it must pass.

Contributions are licensed under the [MIT License](LICENSE).
