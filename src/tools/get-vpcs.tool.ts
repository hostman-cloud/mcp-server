import { READ_ONLY } from "../types/tool-annotations";
import { createToolResponse } from "../utils";
import { getVpcsAction } from "../actions/get-vpcs.action";
import { ToolNames } from "../types/tool-names.enum";

const handler = async () => {
  try {
    const vpcs = await getVpcsAction();

    if (!vpcs || vpcs.length === 0) {
      return createToolResponse(
        `💡 No VPCs found. Create the first one using tool ${ToolNames.CREATE_VPC}`
      );
    }

    return createToolResponse(`📋 VPC list:

    ${JSON.stringify(vpcs, null, 2)}

    💡 Total VPCs: ${vpcs.length}

    🎉 VPC list fetched successfully!`);
  } catch (error) {
    if (error instanceof Error) {
      return createToolResponse(
        `❌ Failed to fetch the VPC list. Reason: ${error.message}`
      );
    }

    return createToolResponse(
      `❌ Unknown error while fetching the VPC list.`
    );
  }
};

export const getVpcsTool = {
  name: ToolNames.GET_VPCS,
  title: "Fetch VPC list",
  description:
    "Returns the list of all virtual private clouds (VPCs) for the current user",
  inputSchema: {},
  annotations: READ_ONLY,
  handler,
};
