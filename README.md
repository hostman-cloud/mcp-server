# Hostman MCP Server (Experimental)

MCP server for automating application deployment to Hostman through the Model Context Protocol.

> **`IMPORTANT`** This project is experimental and may contain unstable functionality. Failures and incomplete features are possible. The server is designed without destructive operations, but it is still recommended to keep an eye on the actions it performs.

## What this fork adds

This is a fork of [hostman-cloud/mcp-server](https://github.com/hostman-cloud/mcp-server). The original can only **create** resources (apps, databases, VPCs, floating IPs, VCS providers). This fork adds monitoring and day-to-day operations, so an assistant can check and run Hostman apps much like the Render MCP:

| Area | What it can do now | Tools |
|------|--------------------|-------|
| Apps | List all apps with status, framework, branch and deployed commit; show one app's settings, domains and IP | `list_apps`, `get_app` |
| Runtime logs | Read an app's logs, last N lines, filtered by text (e.g. `error`) | `get_app_logs` |
| Deploys | List deploys with status and commit; read the build and start logs of any deploy, including why it failed | `list_deploys`, `get_deploy_logs` |
| Usage | CPU, RAM, disk and network over the last N hours as a min / avg / max summary with spikes, or the full series | `get_app_statistics` |
| Databases | List managed database clusters; show one with its networks, users and databases | `list_database_clusters`, `get_database_cluster` |
| Operations | Redeploy (latest or a given commit), restart, stop a running deploy, change build/start command, branch, auto-deploy and environment variables | `deploy_app`, `restart_app`, `stop_deploy`, `update_app_settings` |

Safety:

- **Read-only by default.** Only tools that read are registered. Everything that changes something (the operations above and the original `create_*` / `add_vcs_provider` tools, which create billed resources) needs `HOSTMAN_ALLOW_WRITES=true`. There are no delete tools.
- **Correct MCP annotations.** Read tools are marked `readOnlyHint`, restart and stop are marked `destructiveHint`, so clients only ask for confirmation where it matters. (The original marked every tool as a write.)
- **No secrets in the chat.** `get_app` lists environment variable names only, never values; `get_database_cluster` omits user passwords.
- **Env changes are merged.** `update_app_settings` sets or removes only the variables you name; the API would otherwise replace the whole set. Values are stored exactly as given.

Fixes to the original:

- The startup message went to stdout, which is the MCP protocol channel and can break clients; it now goes to stderr.
- API errors show the HTTP status and Hostman's own message instead of only "Request failed with status code 404".
- `list_apps` reads the branch from `branch`, the field the live API returns (the v1 spec documents `branch_name`).
- `get_vpcs` was registered but missing from this README.

The `npx @hostman/mcp-server` examples below install the **original** npm package, without these additions. To use this fork, run it from a local checkout: see [Running from a local checkout](#running-from-a-local-checkout).

## Integration

### Cursor
[![Install MCP Server](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=hostman-mcp-server&config=eyJjb21tYW5kIjoibnB4IEBob3N0bWFuL21jcC1zZXJ2ZXIiLCJlbnYiOnsiSE9TVE1BTl9UT0tFTiI6InlvdXItYXBpLXRva2VuIn19)

Or add it to Cursor settings (`.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "hostman-mcp-server": {
      "command": "npx",
      "args": ["@hostman/mcp-server"],
      "env": {
        "HOSTMAN_TOKEN": "your-api-token"
      }
    }
  }
}
```

### VS Code

[Add to VS Code](vscode:mcp/install?%7B%22hostman-mcp-server%22%3A%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22%40hostman%2Fmcp-server%22%5D%2C%22env%22%3A%7B%22HOSTMAN_TOKEN%22%3A%22your-api-token%22%7D%7D%7D), or add it to `.vscode/mcp.json`:

```json
{
  "mcp.servers": {
    "hostman-mcp-server": {
      "command": "npx",
      "args": ["@hostman/mcp-server"],
      "env": {
        "HOSTMAN_TOKEN": "your-api-token"
      }
    }
  }
}
```

### Claude Code

```bash
claude mcp add hostman -e HOSTMAN_TOKEN=your-api-token -- npx @hostman/mcp-server
```

### Running from a local checkout

```bash
git clone https://github.com/Jany-M/hostman-mcp-server.git && cd hostman-mcp-server
npm ci && npm run build
claude mcp add hostman --scope user -e HOSTMAN_TOKEN=your-api-token -- node /path/to/hostman-mcp-server/dist/index.js
```

On Windows, give `node` its full path if the client cannot find it (e.g. `"C:\\Program Files\\nodejs\\node.exe"` in JSON). After pulling changes, run `npm run build` again.

### Write tools

By default only **read-only** tools are registered (listing apps, logs, deploys, statistics, databases, presets). Tools that create billed resources or change running apps (`create_*`, `add_vcs_provider`, `deploy_app`, `restart_app`, `stop_deploy`, `update_app_settings`) are registered only when the server runs with `HOSTMAN_ALLOW_WRITES=true`.

The tools that make changes stay off. To turn them on later, add `HOSTMAN_ALLOW_WRITES=true`: another `-e` in the CLI command, or another `env` entry in the Desktop config.

Claude Code CLI (remove and add again, since `claude mcp add` does not edit an existing server):

```bash
claude mcp remove hostman --scope user
claude mcp add hostman --scope user -e HOSTMAN_TOKEN=your-api-token -e HOSTMAN_ALLOW_WRITES=true -- node /path/to/hostman-mcp-server/dist/index.js
```

Claude Desktop (`claude_desktop_config.json`, then restart the app):

```json
"hostman": {
  "command": "node",
  "args": ["/path/to/hostman-mcp-server/dist/index.js"],
  "env": {
    "HOSTMAN_TOKEN": "your-api-token",
    "HOSTMAN_ALLOW_WRITES": "true"
  }
}
```

Every tool carries MCP annotations (`readOnlyHint`, `destructiveHint`), so clients can skip confirmation for reads and ask before changes. There are no delete tools.

Secrets are not returned: `get_app` lists environment variable **names** only, and `get_database_cluster` omits user passwords.

## Tools

### Monitoring (read-only)

#### `list_apps`

Lists all App Platform applications with ID, status, type, framework, branch and deployed commit.

#### `get_app`

Returns one application's settings and state (status, build/run commands, branch, commit, domains, IP). Environment variables by name only.

#### `get_app_logs`

Returns the application's runtime logs. Optional `tail` (last N lines, default 200) and `grep` (case-insensitive filter).

#### `get_app_statistics`

Summarizes CPU, RAM, disk and network usage for the last `hours` (default 1): min / avg / max per metric with the time of the peak, plus readings at least 3× the average. `raw: true` returns the full time series.

#### `list_deploys`

Lists an application's deploys, newest first: ID, status, commit, start and end time.

#### `get_deploy_logs`

Returns the build and start logs of a deploy (the newest by default). Optional `deploy_id`, `debug`, `tail`, `grep`.

#### `list_database_clusters`

Lists managed database clusters with ID, type, status and location.

#### `get_database_cluster`

Returns a database cluster with its networks, users (without passwords) and databases.

### Operations (require `HOSTMAN_ALLOW_WRITES=true`)

#### `deploy_app`

Starts a new build and deploy from the app's branch, or from a given `commit_sha`.

#### `restart_app`

Restarts a backend application's container without rebuilding.

#### `stop_deploy`

Stops a running deploy.

#### `update_app_settings`

Changes the build/start command, branch, auto-deploy, or environment variables. `set_envs` and `unset_envs` are merged into the current variables, so other variables are kept. Values are stored exactly as given.

### Provisioning

#### `create_hostman_app`

Creates an application in Hostman with automatic detection of project parameters.

#### `add_vcs_provider`

Adds a VCS provider for connecting Git repositories.

#### `get_vcs_providers`

Returns the list of all VCS providers.

#### `get_vcs_provider_repositories`

Returns the list of repositories for a given provider.

#### `get_vcs_provider_by_repository_url`

Finds a VCS provider by repository URL.

#### `get_allowed_presets`

Returns the list of available presets for creating an application.

#### `get_deploy_settings`

Returns default deploy settings for various frameworks.

#### `create_floating_ip`

Creates a new floating IP address in the specified availability zone.

#### `create_vpc`

Creates a new virtual private cloud (VPC) in the specified availability zone.

#### `create_database`

Creates a new database in Hostman with the specified parameters.

#### `get_database_presets`

Returns the list of available preset configurations for creating databases.

#### `get_vpcs`

Returns the list of virtual private clouds (VPCs).

## Prompts

### `create_app_prompt`

Helps create an application in Hostman with automatic detection of project parameters.

### `add_vcs_provider_prompt`

Helps add a VCS provider for connecting a repository.

## Usage

Run the prompts, or simply say something like: "Deploy my app to Hostman" — the server will automatically detect the application type and framework and create it in Hostman.

## Important

After creating an application, set its environment variables in the Hostman control panel, or with `update_app_settings` (`set_envs`) when write tools are enabled. The chatbot does not have access to your project's `.env` file.
