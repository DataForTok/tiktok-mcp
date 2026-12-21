# Security

## Reporting a vulnerability

Write to info@datafortok.com with "Security" in the subject. Do not open a public issue or pull request for a security problem.

Say what you found, how to reproduce it and what it affects: the stdio bridge in this repository (`@datafortok/mcp`), the remote MCP server at `https://api.datafortok.com/mcp`, or the [DataForTok](https://datafortok.com) website and API. Leave real API keys, tokens and other people's data out of the report.

## Supported versions

Fixes go into the latest release of `@datafortok/mcp` on npm. The remote server has one version, the one that is running.

## If an API key leaked

Revoke it at https://datafortok.com/dashboard/keys and create a new one. A revoked key stops working at once.
