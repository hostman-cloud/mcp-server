import { getDatabaseClustersAction } from "../actions/database-clusters.action";
import { ToolNames } from "../types/tool-names.enum";
import { READ_ONLY } from "../types/tool-annotations";
import { runTool } from "../utils";

const handler = async () =>
  runTool("Failed to fetch the database cluster list", async () => {
    const clusters = await getDatabaseClustersAction();
    if (clusters.length === 0) {
      return "💡 No database clusters found.";
    }
    const rows = clusters.map(
      (c) => `🔹 ${c.name} (ID: ${c.id}) · ${c.type} · ${c.status} · ${c.location ?? "-"}`
    );
    return `🗄️ Database clusters (${clusters.length}):\n\n${rows.join("\n")}`;
  });

export const listDatabaseClustersTool = {
  name: ToolNames.LIST_DATABASE_CLUSTERS,
  title: "List database clusters",
  description:
    "Lists managed database clusters (PostgreSQL, MySQL, Valkey/Redis, ...) with ID, type, status and location",
  inputSchema: {},
  annotations: READ_ONLY,
  handler,
};
