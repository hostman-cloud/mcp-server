import { z } from "zod";
import { deployAppAction } from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { WRITE } from "../types/tool-annotations";
import { runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
  commit_sha: z
    .string({ description: "Commit to deploy (default: latest commit of the app's branch)" })
    .optional(),
};

const handler = async ({ app_id, commit_sha }: { app_id: string; commit_sha?: string }) =>
  runTool(`Failed to start a deploy of application ${app_id}`, async () => {
    const result = await deployAppAction(app_id, commit_sha);
    return `🚀 Deploy started for application ${app_id}${commit_sha ? ` at ${commit_sha}` : ""}. Follow it with ${ToolNames.LIST_DEPLOYS} and ${ToolNames.GET_DEPLOY_LOGS}.\n\n${JSON.stringify(result, null, 2)}`;
  });

export const deployAppTool = {
  name: ToolNames.DEPLOY_APP,
  title: "Deploy application",
  description:
    "Starts a new build and deploy of an application from its branch (or a given commit). The running version keeps serving until the new one is up",
  inputSchema,
  annotations: WRITE,
  handler,
};
