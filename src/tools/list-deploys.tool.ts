import { z } from "zod";
import { getAppDeploysAction } from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { READ_ONLY } from "../types/tool-annotations";
import { runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
  limit: z
    .number({ description: "How many deploys to return, newest first (default 10)" })
    .int()
    .positive()
    .max(100)
    .optional(),
};

const handler = async ({ app_id, limit = 10 }: { app_id: string; limit?: number }) =>
  runTool(`Failed to fetch deploys of application ${app_id}`, async () => {
    const deploys = await getAppDeploysAction(app_id, limit);
    if (deploys.length === 0) {
      return "💡 No deploys yet.";
    }
    const rows = deploys.map(
      (d) =>
        `🔹 ${d.id} · ${d.status} · ${d.commit_sha?.slice(0, 7) ?? "-"} ${(d.commit_msg ?? "").split("\n")[0]} · ${d.started_at ?? "-"} → ${d.ended_at ?? "running"}`
    );
    return `🚀 Deploys of application ${app_id}:\n\n${rows.join("\n")}`;
  });

export const listDeploysTool = {
  name: ToolNames.LIST_DEPLOYS,
  title: "List deploys",
  description:
    "Lists an application's deploys, newest first: deploy ID, status, commit and start/end time",
  inputSchema,
  annotations: READ_ONLY,
  handler,
};
