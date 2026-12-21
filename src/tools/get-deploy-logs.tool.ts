import { z } from "zod";
import { getDeployLogsAction } from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { READ_ONLY } from "../types/tool-annotations";
import { filterLines, runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
  deploy_id: z
    .string({ description: "Deploy ID from list_deploys (default: the newest deploy)" })
    .optional(),
  debug: z
    .boolean({ description: "Include debug lines (full build output)" })
    .optional(),
  tail: z
    .number({ description: "Return only the last N lines (default 200)" })
    .int()
    .positive()
    .max(2000)
    .optional(),
  grep: z
    .string({ description: "Keep only lines containing this text (case-insensitive)" })
    .optional(),
};

const handler = async ({
  app_id,
  deploy_id,
  debug = false,
  tail = 200,
  grep,
}: {
  app_id: string;
  deploy_id?: string;
  debug?: boolean;
  tail?: number;
  grep?: string;
}) =>
  runTool(`Failed to fetch deploy logs of application ${app_id}`, async () => {
    const { deploy, lines: all } = await getDeployLogsAction(app_id, deploy_id, debug);
    if (!deploy && !deploy_id) {
      return "💡 No deploys yet.";
    }
    const lines = filterLines(all, tail, grep);
    const header = deploy
      ? `${deploy.id} (${deploy.status}, ${deploy.commit_sha?.slice(0, 7) ?? "-"})`
      : deploy_id;
    return `🧱 Deploy ${header} logs (last ${lines.length} of ${all.length}${grep ? `, matching "${grep}"` : ""}):\n\n${lines.join("\n")}`;
  });

export const getDeployLogsTool = {
  name: ToolNames.GET_DEPLOY_LOGS,
  title: "Get deploy logs",
  description:
    "Returns the build and start logs of a deploy (the newest one by default), including the failure reason of a failed deploy",
  inputSchema,
  annotations: READ_ONLY,
  handler,
};
