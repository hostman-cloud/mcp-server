import { z } from "zod";
import { getDatabaseClusterAction } from "../actions/database-clusters.action";
import { ToolNames } from "../types/tool-names.enum";
import { READ_ONLY } from "../types/tool-annotations";
import { runTool } from "../utils";

const inputSchema = {
  cluster_id: z.string({
    description: "Database cluster ID (from list_database_clusters)",
  }),
};

const handler = async ({ cluster_id }: { cluster_id: string }) =>
  runTool(`Failed to fetch database cluster ${cluster_id}`, async () => {
    const cluster = await getDatabaseClusterAction(cluster_id);
    return `🗄️ Database cluster ${cluster.name} (ID: ${cluster.id}):\n\n${JSON.stringify(cluster, null, 2)}`;
  });

export const getDatabaseClusterTool = {
  name: ToolNames.GET_DATABASE_CLUSTER,
  title: "Get database cluster",
  description:
    "Returns a database cluster's settings, networks, users (without passwords) and databases",
  inputSchema,
  annotations: READ_ONLY,
  handler,
};
