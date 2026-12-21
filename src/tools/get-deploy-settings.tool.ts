import { READ_ONLY } from "../types/tool-annotations";
import { ToolNames } from "../types/tool-names.enum";
import { createToolResponse } from "../utils";
import { getDeploySettingsAction } from "../actions/get-deploy-settings.action";

const handler = async () => {
  try {
    const deploySettings = await getDeploySettingsAction();

    const responseMessage = `📋 Default deploy settings:

${deploySettings
  .map(
    (setting) => `🔹 ${setting.framework}:
     build_cmd: ${setting.build_cmd ?? ""}
     index_dir: ${setting.index_dir ?? ""}
     run_cmd: ${setting.run_cmd ?? ""}`
  )
  .join("\n\n")}

💡 Use these settings when creating an application by populating the matching fields based on the framework`;

    return createToolResponse(responseMessage);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to fetch deploy settings. Reason: ${error.message}`
      );
    }

    return createToolResponse(
      `❌ Unknown error while fetching deploy settings.`
    );
  }
};

export const getDeploySettingsTool = {
  name: ToolNames.GET_DEPLOY_SETTINGS,
  title: "Fetch default deploy settings",
  description:
    "Returns default deploy settings for various frameworks",
  inputSchema: {},
  annotations: READ_ONLY,
  handler,
};
