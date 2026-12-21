import { z } from "zod";
import { stopDeployAction } from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { DISRUPTIVE_WRITE } from "../types/tool-annotations";
import { runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
  deploy_id: z.string({ description: "Running deploy ID (from list_deploys)" }),
};

const handler = async ({ app_id, deploy_id }: { app_id: string; deploy_id: string }) =>
  runTool(`Failed to stop deploy ${deploy_id}`, async () => {
    await stopDeployAction(app_id, deploy_id);
    return `⏹️ Deploy ${deploy_id} of application ${app_id} stopped.`;
  });

export const stopDeployTool = {
  name: ToolNames.STOP_DEPLOY,
  title: "Stop deploy",
  description: "Stops a running deploy of an application",
  inputSchema,
  annotations: DISRUPTIVE_WRITE,
  handler,
};
