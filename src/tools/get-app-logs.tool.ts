import { z } from "zod";
import { getAppLogsAction } from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { READ_ONLY } from "../types/tool-annotations";
import { filterLines, runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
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
  tail = 200,
  grep,
}: {
  app_id: string;
  tail?: number;
  grep?: string;
}) =>
  runTool(`Failed to fetch logs of application ${app_id}`, async () => {
    const all = await getAppLogsAction(app_id);
    const lines = filterLines(all, tail, grep);
    if (lines.length === 0) {
      return grep
        ? `💡 No log lines match "${grep}" (${all.length} lines checked).`
        : "💡 The application has no logs yet.";
    }
    return `📜 Application ${app_id} logs (last ${lines.length} of ${all.length}${grep ? `, matching "${grep}"` : ""}):\n\n${lines.join("\n")}`;
  });

export const getAppLogsTool = {
  name: ToolNames.GET_APP_LOGS,
  title: "Get application logs",
  description:
    "Returns the application's runtime logs (stdout/stderr of the running container), newest last. Use grep to find errors",
  inputSchema,
  annotations: READ_ONLY,
  handler,
};
