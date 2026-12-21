import { READ_ONLY } from "../types/tool-annotations";
import { createToolResponse } from "../utils";
import { getVcsProvidersAction } from "../actions/get-vcs-providers.action";
import { ToolNames } from "../types/tool-names.enum";

const handler = async () => {
  try {
    const providers = await getVcsProvidersAction();

    if (!providers || providers.length === 0) {
      return createToolResponse(
        `💡 No VCS providers found. Add the first one using tool ${ToolNames.ADD_VCS_PROVIDER}`
      );
    }

    const providersList = providers
      .map(
        (provider) =>
          `🔹 ${provider.provider} provider
        ID: ${provider.provider_id}
        Name: ${provider.login}`
      )
      .join("\n\n");

    return createToolResponse(`📋 VCS providers:

    ${providersList}

    💡 Total providers: ${providers.length}

    🎉 Provider list fetched successfully!`);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to fetch the VCS provider list. Reason: ${error.message}`
      );
    }

    return createToolResponse(
      `❌ Unknown error while fetching the VCS provider list.`
    );
  }
};

export const getVcsProvidersTool = {
  name: ToolNames.GET_VCS_PROVIDERS,
  title: "Fetch VCS providers",
  description: "Returns the list of all configured VCS providers",
  inputSchema: {},
  annotations: READ_ONLY,
  handler,
};
