import { READ_ONLY } from "../types/tool-annotations";
import { z } from "zod";
import { createToolResponse } from "../utils";
import { ToolNames } from "../types/tool-names.enum";
import { getVcsProviderRepositoriesAction } from "../actions/get-vcs-provider-repositories.action";
import { GetVcsProviderRepositoriesRequestDto } from "../types/dto/get-vcs-provider-repositories-request.dto";

const inputSchema = {
  provider_id: z.string({
    description: "Provider ID to fetch the repository list for",
  }),
};

const handler = async (params: GetVcsProviderRepositoriesRequestDto) => {
  try {
    const repositories = await getVcsProviderRepositoriesAction(
      params.provider_id
    );

    if (!repositories || repositories.length === 0) {
      return createToolResponse(
        `💡 No repositories found. Verify the provider ID: ${params.provider_id}`
      );
    }

    const repositoriesList = repositories
      .map((repo) => `🔹 ${repo.url} (ID: ${repo.id})`)
      .join("\n\n");

    return createToolResponse(`📋 Repositories for provider ${params.provider_id}:

${repositoriesList}

💡 Total repositories: ${repositories.length}

🎉 Repository list fetched successfully!`);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to fetch the repository list. Reason: ${error.message}`
      );
    }
    return createToolResponse(
      `❌ Unknown error while fetching the repository list.`
    );
  }
};

export const getVcsProviderRepositoriesTool = {
  name: ToolNames.GET_VCS_PROVIDER_REPOSITORIES,
  title: "Fetch VCS provider repositories",
  description: "Returns the repository list for a given VCS provider ID",
  inputSchema,
  annotations: READ_ONLY,
  handler,
};
