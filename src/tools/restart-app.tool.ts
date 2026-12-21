import { z } from "zod";
import { changeAppStateAction } from "../actions/apps.action";
import { AppActions } from "../types/app.type";
import { ToolNames } from "../types/tool-names.enum";
import { DISRUPTIVE_WRITE } from "../types/tool-annotations";
import { runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
};

const handler = async ({ app_id }: { app_id: string }) =>
  runTool(`Failed to restart application ${app_id}`, async () => {
    await changeAppStateAction(app_id, AppActions.REBOOT);
    return `🔄 Application ${app_id} is restarting (same build, no redeploy).`;
  });

export const restartAppTool = {
  name: ToolNames.RESTART_APP,
  title: "Restart application",
  description:
    "Restarts a backend application's container without rebuilding it. The app is briefly unavailable",
  inputSchema,
  annotations: DISRUPTIVE_WRITE,
  handler,
};
