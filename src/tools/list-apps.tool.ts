import { getAppsAction } from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { READ_ONLY } from "../types/tool-annotations";
import { runTool } from "../utils";

const handler = async () =>
  runTool("Failed to fetch the application list", async () => {
    const apps = await getAppsAction();
    if (apps.length === 0) {
      return "💡 No applications found.";
    }
    const rows = apps.map(
      (app) =>
        `🔹 ${app.name} (ID: ${app.id}) · ${app.status} · ${app.type}/${app.framework ?? "-"} · branch ${app.branch ?? app.branch_name ?? "-"} · ${app.commit_sha?.slice(0, 7) ?? "-"}`
    );
    return `📋 Applications (${apps.length}):\n\n${rows.join("\n")}`;
  });

export const listAppsTool = {
  name: ToolNames.LIST_APPS,
  title: "List applications",
  description:
    "Lists all App Platform applications with ID, status, type, framework, branch and deployed commit",
  inputSchema: {},
  annotations: READ_ONLY,
  handler,
};
