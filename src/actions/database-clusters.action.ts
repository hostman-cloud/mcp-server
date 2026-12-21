import { dbaasApiClient } from "../api";
import { DatabaseCluster, DatabaseUser } from "../types/database-cluster.type";

export const getDatabaseClustersAction = (): Promise<DatabaseCluster[]> =>
  dbaasApiClient.getDatabaseClusters();

/**
 * Cluster with its users and databases. User passwords are never returned.
 */
export const getDatabaseClusterAction = async (clusterId: string) => {
  const [cluster, users, databases] = await Promise.all([
    dbaasApiClient.getDatabaseCluster(clusterId),
    dbaasApiClient.getDatabaseUsers(clusterId),
    dbaasApiClient.getDatabaseInstances(clusterId),
  ]);
  return {
    ...cluster,
    users: users.map(({ password: _password, ...user }: DatabaseUser) => user),
    databases,
  };
};
