import { z } from "zod";
import { getAppAction } from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { READ_ONLY } from "../types/tool-annotations";
import { runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
};

const handler = async ({ app_id }: { app_id: string }) =>
  runTool(`Failed to fetch application ${app_id}`, async () => {
    const app = await getAppAction(app_id);
    return `📋 Application ${app.name} (ID: ${app.id}):\n\n${JSON.stringify(app, null, 2)}`;
  });

export const getAppTool = {
  name: ToolNames.GET_APP,
  title: "Get application",
  description:
    "Returns one application's settings and state: status, build/run commands, branch, commit, domains, IP. Environment variables are listed by name only, never values",
  inputSchema,
  annotations: READ_ONLY,
  handler,
};
