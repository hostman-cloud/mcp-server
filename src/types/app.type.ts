/**
 * Application as returned by GET /api/v1/apps and /api/v1/apps/{app_id}.
 * Only the fields the tools read are typed; the API returns more.
 */
export type App = {
  id: number;
  name: string;
  type: string;
  status: string;
  framework?: string;
  language?: string;
  ip?: string;
  location?: string;
  /** Returned by the live API (the v1 spec documents branch_name). */
  branch?: string;
  branch_name?: string;
  commit_sha?: string;
  is_auto_deploy?: boolean;
  build_cmd?: string;
  run_cmd?: string;
  index_dir?: string;
  start_time?: string;
  domains?: { fqdn?: string }[];
  envs?: Record<string, string>;
};

export type Deploy = {
  id: string;
  app_id: string;
  status: string;
  commit_sha?: string;
  commit_msg?: string;
  started_at?: string;
  ended_at?: string;
};

export enum AppActions {
  REBOOT = "reboot",
  PAUSE = "pause",
  RESUME = "resume",
}

export type UpdateAppSettingsDto = {
  build_cmd?: string;
  run_cmd?: string;
  branch_name?: string;
  is_auto_deploy?: boolean;
  envs?: Record<string, string>;
};
