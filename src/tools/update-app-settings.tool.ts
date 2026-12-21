import { z } from "zod";
import {
  updateAppSettingsAction,
  UpdateAppSettingsParams,
} from "../actions/apps.action";
import { ToolNames } from "../types/tool-names.enum";
import { WRITE } from "../types/tool-annotations";
import { runTool } from "../utils";

const inputSchema = {
  app_id: z.string({ description: "Application ID (from list_apps)" }),
  build_cmd: z.string({ description: "New build command" }).optional(),
  run_cmd: z
    .string({ description: "New start command (backend apps; runs without a shell)" })
    .optional(),
  branch_name: z.string({ description: "Branch to build from" }).optional(),
  is_auto_deploy: z
    .boolean({ description: "Deploy automatically on every new commit" })
    .optional(),
  set_envs: z
    .record(z.string(), z.string(), {
      description: "Environment variables to add or change; other variables stay as they are",
    })
    .optional(),
  unset_envs: z
    .array(z.string(), { description: "Environment variable names to remove" })
    .optional(),
};

const handler = async ({
  app_id,
  ...params
}: UpdateAppSettingsParams & { app_id: string }) =>
  runTool(`Failed to update application ${app_id}`, async () => {
    const changed = Object.entries(params)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) =>
        key === "set_envs"
          ? `set_envs: ${Object.keys(value as object).join(", ")}`
          : key === "unset_envs"
            ? `unset_envs: ${(value as string[]).join(", ")}`
            : `${key}: ${JSON.stringify(value)}`
      );
    if (changed.length === 0) {
      return "💡 Nothing to change: pass at least one setting.";
    }
    const app = await updateAppSettingsAction(app_id, params);
    return `✅ Application ${app.name} (ID: ${app.id}) updated: ${changed.join("; ")}. Hostman may redeploy the app to apply it.\n\nEnvironment variable names now: ${app.env_names.join(", ")}`;
  });

export const updateAppSettingsTool = {
  name: ToolNames.UPDATE_APP_SETTINGS,
  title: "Update application settings",
  description:
    "Changes an application's build/start command, branch, auto-deploy, or environment variables (set_envs / unset_envs merge into the current ones; values are stored exactly as given)",
  inputSchema,
  annotations: WRITE,
  handler,
};
