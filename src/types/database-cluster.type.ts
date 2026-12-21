/**
 * Managed database cluster (GET /api/v1/databases) and its users / instances.
 * Only the fields the tools read are typed; the API returns more.
 */
export type DatabaseCluster = {
  id: number;
  name: string;
  type: string;
  status: string;
  location?: string;
  port?: number;
  networks?: unknown[];
  [key: string]: unknown;
};

export type DatabaseUser = {
  id: number;
  login: string;
  password?: string;
  description?: string;
  host?: string;
  created_at?: string;
  instances?: unknown[];
};

export type DatabaseInstance = {
  id: number;
  name: string;
  description?: string;
  created_at?: string;
};
