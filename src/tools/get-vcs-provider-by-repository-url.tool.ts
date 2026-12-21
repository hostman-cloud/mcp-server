import { READ_ONLY } from "../types/tool-annotations";
import { createToolResponse } from "../utils";
import { ToolNames } from "../types/tool-names.enum";
import { z } from "zod";
import { getVcsProvidersAction } from "../actions/get-vcs-providers.action";

const inputSchema = {
  repository_url: z.string({
    description: "Repository URL to look up the VCS provider for",
  }),
};

const handler = async (params: { repository_url: string }) => {
  try {
    const providers = await getVcsProvidersAction();

    const provider = providers?.find((provider) =>
      params.repository_url.includes(provider.login.replace(/^[^\/]+\//, ''))
    );

    if (!provider) {
      return createToolResponse(
        `💡 No VCS providers found. Add the first one using tool ${ToolNames.ADD_VCS_PROVIDER}`
      );
    }

    return createToolResponse(`🔍 VCS provider found:

    🔹 ${provider.provider} provider
    ID: ${provider.provider_id}
    Name: ${provider.login}

    🎉 VCS provider successfully located!`);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to look up the VCS provider. Reason: ${error.message}`
      );
    }

    return createToolResponse(
      `❌ Unknown error while looking up the VCS provider.`
    );
  }
};

export const getVcsProviderByRepositoryUrlTool = {
  name: ToolNames.GET_VCS_PROVIDER_BY_REPOSITORY_URL,
  title: "Find VCS provider by repository URL",
  description: "Finds a VCS provider by repository URL",
  inputSchema,
  annotations: READ_ONLY,
  handler,
};
