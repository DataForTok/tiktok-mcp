#!/usr/bin/env node
/**
 * A stdio bridge to the DataForTok remote MCP server, for MCP clients that only start local
 * servers. It connects to the remote server over Streamable HTTP with your API key and serves the
 * remote's tools (and resources and prompts, if it offers any) on stdin/stdout, forwarding each
 * request unchanged.
 */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  CallToolResultSchema,
  GetPromptRequestSchema,
  ListPromptsRequestSchema,
  ListResourcesRequestSchema,
  ListResourceTemplatesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
  type ServerCapabilities,
} from "@modelcontextprotocol/sdk/types.js";

const NAME = "datafortok-mcp";
const VERSION = "1.0.0";
const DEFAULT_URL = "https://api.datafortok.com/mcp";
/** Scraper tools wait up to 50 s for their job on the server; leave room for that. */
const TOOL_CALL_TIMEOUT_MS = 120_000;

function fail(message: string): never {
  process.stderr.write(`${NAME}: ${message}\n`);
  process.exit(1);
}

const apiKey = process.env.DATAFORTOK_API_KEY?.trim();
if (!apiKey) {
  fail(
    "DATAFORTOK_API_KEY is not set. Create an API key at https://datafortok.com/signup " +
      "(Dashboard > API keys) and pass it in the server's env.",
  );
}

let remoteUrl: URL;
try {
  remoteUrl = new URL(process.env.DATAFORTOK_MCP_URL?.trim() || DEFAULT_URL);
} catch {
  fail("DATAFORTOK_MCP_URL is not a valid URL.");
}

// The remote server: every request carries the API key as a bearer token.
const remote = new Client({ name: NAME, version: VERSION });
try {
  await remote.connect(
    new StreamableHTTPClientTransport(remoteUrl, {
      requestInit: { headers: { Authorization: `Bearer ${apiKey}` } },
    }),
  );
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  fail(`could not connect to ${remoteUrl.origin}${remoteUrl.pathname}: ${message}`);
}

// The local server offers what the remote offers, and nothing else.
const offered = remote.getServerCapabilities() ?? {};
const capabilities: ServerCapabilities = {};
if (offered.tools) capabilities.tools = {};
if (offered.resources) capabilities.resources = {};
if (offered.prompts) capabilities.prompts = {};

const local = new Server(
  { name: NAME, version: VERSION },
  { capabilities, instructions: remote.getInstructions() },
);

if (capabilities.tools) {
  local.setRequestHandler(ListToolsRequestSchema, (request) => remote.listTools(request.params));
  // Sent as a raw request so the result (structured content, isError) passes through unchanged.
  local.setRequestHandler(CallToolRequestSchema, (request) =>
    remote.request({ method: "tools/call", params: request.params }, CallToolResultSchema, {
      timeout: TOOL_CALL_TIMEOUT_MS,
    }),
  );
}
if (capabilities.resources) {
  local.setRequestHandler(ListResourcesRequestSchema, (request) =>
    remote.listResources(request.params),
  );
  local.setRequestHandler(ListResourceTemplatesRequestSchema, (request) =>
    remote.listResourceTemplates(request.params),
  );
  local.setRequestHandler(ReadResourceRequestSchema, (request) =>
    remote.readResource(request.params),
  );
}
if (capabilities.prompts) {
  local.setRequestHandler(ListPromptsRequestSchema, (request) => remote.listPrompts(request.params));
  local.setRequestHandler(GetPromptRequestSchema, (request) => remote.getPrompt(request.params));
}

// When the local client goes away (stdin closed), close the remote session too and exit.
const shutdown = () => void remote.close().finally(() => process.exit(0));
local.onclose = shutdown;
process.stdin.on("end", shutdown);

await local.connect(new StdioServerTransport());
