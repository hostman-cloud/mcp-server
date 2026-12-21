import { READ_ONLY } from "../types/tool-annotations";
import { createToolResponse } from "../utils";
import { getDatabasePresetsAction } from "../actions/get-database-presets.action";
import { ToolNames } from "../types/tool-names.enum";

const handler = async () => {
  try {
    const presets = await getDatabasePresetsAction();

    if (!presets || !presets.length) {
      return createToolResponse(
        `❌ Failed to fetch the list of database presets`
      );
    }

    const response = `📊 **Hostman database presets**\n\n;${JSON.stringify(presets, null, 2)}`;

    return createToolResponse(response);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to fetch database presets. Reason: ${error.message}`
      );
    }
    return createToolResponse(
      `❌ Unknown error while fetching database presets`
    );
  }
};

export const getDatabasePresetsTool = {
  name: ToolNames.GET_DATABASE_PRESETS,
  title: "Fetch database presets",
  description:
    "Returns the list of available preset configurations for creating databases",
  inputSchema: {},
  annotations: READ_ONLY,
  handler,
};
