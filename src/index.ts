#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import * as tools from "./tools";
import * as resources from "./resources";
import * as prompts from "./prompts";
import { getVersion, writesAllowed } from "./utils";
import { WRITE } from "./types/tool-annotations";

type ToolDefinition = (typeof tools)[keyof typeof tools] & {
  annotations?: typeof WRITE;
};

const startServer = async () => {
  const server = new McpServer(
    {
      name: "hostman-mcp-server",
      title: "Hostman MCP Server",
      version: getVersion(),
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
    }
  );

  // Only read-only tools unless HOSTMAN_ALLOW_WRITES=true: everything else
  // creates billed resources or changes running apps.
  const allowWrites = writesAllowed();

  (Object.values(tools) as ToolDefinition[])
    .filter((tool) => allowWrites || tool.annotations?.readOnlyHint)
    .forEach((tool) => {
      server.registerTool(
        tool.name,
        {
          title: tool.title,
          description: tool.description,
          inputSchema: tool.inputSchema,
          annotations: { title: tool.title, ...(tool.annotations ?? WRITE) },
        },
        tool.handler as never
      );
    });

  Object.values(resources).forEach((resource) => {
    server.registerResource(
      resource.name,
      resource.uri,
      {
        title: resource.title,
        description: resource.description,
      },
      resource.handler
    );
  });

  Object.values(prompts).forEach((prompt) => {
    server.registerPrompt(prompt.name, prompt.config, prompt.handler);
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
};

startServer()
  .then(() => {
    // stderr: stdout carries the MCP protocol and must stay JSON-RPC only.
    console.error(
      `Hostman MCP server started (write tools ${writesAllowed() ? "enabled" : "disabled"})`
    );
  })
  .catch((error) => {
    console.error("Failed to start Hostman MCP server:", error);
    process.exit(1);
  });
