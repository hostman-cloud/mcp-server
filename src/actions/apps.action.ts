import { appsApiClient } from "../api";
import { App, AppActions, Deploy } from "../types/app.type";

/**
 * App as shown to the model: env variable values are never returned, only
 * their names (values often hold database passwords and API keys).
 */
export type AppSummary = Omit<App, "envs"> & { env_names: string[] };

export const summarizeApp = ({ envs, ...app }: App): AppSummary => ({
  ...app,
  env_names: Object.keys(envs || {}).sort(),
});

export const getAppsAction = async (): Promise<AppSummary[]> =>
  (await appsApiClient.getApps()).map(summarizeApp);

export const getAppAction = async (appId: string): Promise<AppSummary> =>
  summarizeApp(await appsApiClient.getApp(appId));

export const getAppLogsAction = (appId: string): Promise<string[]> =>
  appsApiClient.getAppLogs(appId);

export const getAppStatisticsAction = (
  appId: string,
  dateFrom: string,
  dateTo: string
): Promise<unknown> =>
  appsApiClient.getAppStatistics(appId, dateFrom, dateTo);

export const getAppDeploysAction = (
  appId: string,
  limit: number
): Promise<Deploy[]> => appsApiClient.getAppDeploys(appId, limit);

/**
 * Deploy logs; without a deploy ID, the newest deploy is used.
 */
export const getDeployLogsAction = async (
  appId: string,
  deployId: string | undefined,
  debug: boolean
): Promise<{ deploy: Deploy | undefined; lines: string[] }> => {
  const deploys = await appsApiClient.getAppDeploys(appId, deployId ? 20 : 1);
  const deploy = deployId ? deploys.find((d) => d.id === deployId) : deploys[0];
  const id = deployId || deploy?.id;
  if (!id) {
    return { deploy: undefined, lines: [] };
  }
  return { deploy, lines: await appsApiClient.getDeployLogs(appId, id, debug) };
};

export const deployAppAction = (appId: string, commitSha?: string) =>
  appsApiClient.createDeploy(appId, commitSha);

export const stopDeployAction = (appId: string, deployId: string) =>
  appsApiClient.stopDeploy(appId, deployId);

export const changeAppStateAction = (appId: string, action: AppActions) =>
  appsApiClient.updateAppState(appId, action);

export type UpdateAppSettingsParams = {
  build_cmd?: string;
  run_cmd?: string;
  branch_name?: string;
  is_auto_deploy?: boolean;
  set_envs?: Record<string, string>;
  unset_envs?: string[];
};

/**
 * PATCH /apps/{id} replaces the whole `envs` object, so env changes are
 * merged into the current variables first: only the named keys change.
 */
export const updateAppSettingsAction = async (
  appId: string,
  { set_envs, unset_envs, ...settings }: UpdateAppSettingsParams
): Promise<AppSummary> => {
  const changesEnvs = Boolean(
    (set_envs && Object.keys(set_envs).length) || unset_envs?.length
  );
  let envs: Record<string, string> | undefined;
  if (changesEnvs) {
    const current = (await appsApiClient.getApp(appId)).envs || {};
    envs = { ...current, ...(set_envs || {}) };
    for (const key of unset_envs || []) {
      delete envs[key];
    }
  }
  const updated = await appsApiClient.updateAppSettings(appId, {
    ...settings,
    ...(envs ? { envs } : {}),
  });
  return summarizeApp(updated);
};
