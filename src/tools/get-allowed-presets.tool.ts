import { READ_ONLY } from "../types/tool-annotations";
import { ToolNames } from "../types/tool-names.enum";
import { createToolResponse } from "../utils";
import { getAllowedPresetsAction } from "../actions/get-allowed-presets.action";

const handler = async () => {
  try {
    const presets = await getAllowedPresetsAction();

    const responseMessage = `📋 Available presets for creating an application:

🔹 Backend presets:
${
  presets.backend_presets
    ?.map(
      (preset) =>
        `ID: ${preset.id} | ${preset.description_short}
     💰 Price: $${preset.price}/mo
     🖥️ CPU: ${preset.cpu}
     💾 RAM: ${preset.ram / 1024}Gb
     💿 Disk: ${preset.disk / 1024}Gb
     ⚡ Frequency: ${preset.cpu_frequency}GHz`
    )
    .join("\n\n") || "  No backend presets available"
}

🔹 Frontend presets:
${
  presets.frontend_presets
    ?.map(
      (preset) =>
        `ID: ${preset.id} | ${preset.description_short}
     💰 Price: $${preset.price}/mo
     💿 Disk: ${preset.disk}Mb`
    )
    .join("\n\n") || "  No frontend presets available"
}

💡 Use the preset ID in the preset_id field when creating an application`;

    return createToolResponse(responseMessage);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to fetch presets. Reason: ${error.message}`
      );
    }

    return createToolResponse(`❌ Unknown error while fetching presets.`);
  }
};

export const getAllowedPresetsTool = {
  name: ToolNames.GET_ALLOWED_PRESETS,
  title: "Fetch allowed application presets",
  description: "Returns the list of available presets for creating an application",
  inputSchema: {},
  annotations: READ_ONLY,
  handler,
};
