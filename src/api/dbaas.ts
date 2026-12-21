import { BaseApiClient } from "./client";
import { CreateFloatingIpRequestDto } from "../types/dto/create-floating-ip-request.dto";
import { CreateFloatingIpResponseDto } from "../types/dto/create-floating-ip-response.dto";
import { CreateVpcRequestDto } from "../types/dto/create-vpc-request.dto";
import { CreateVpcResponseDto } from "../types/dto/create-vpc-response.dto";
import { CreateDatabaseRequestDto } from "../types/dto/create-database-request.dto";
import { CreateDatabaseResponseDto } from "../types/dto/create-database-response.dto";
import { Database } from "../types/database.type";
import {
  DatabasePreset,
  DatabasePresetsResponse,
} from "../types/database-preset.type";
import { AvailabilityZones } from "../types/availability-zones.enum";
import { CreateDbParams } from "../types/create-db-params.type";
import { Vpc } from "../types/vpc.type";
import { FloatingIp } from "../types/floating-ip.type";
import { GetVpcsResponseDto } from "../types/dto/get-vpcs-response.dto";
import {
  DatabaseCluster,
  DatabaseInstance,
  DatabaseUser,
} from "../types/database-cluster.type";

export class DbaasApiClient extends BaseApiClient {
  /**
   * Create a new floating IP address
   */
  async createFloatingIp(
    availabilityZone: AvailabilityZones,
    isDdosGuard: boolean = false
  ): Promise<FloatingIp> {
    const requestData: CreateFloatingIpRequestDto = {
      availability_zone: availabilityZone,
      is_ddos_guard: isDdosGuard,
    };

    const response = await this.post<CreateFloatingIpResponseDto>(
      "/api/v1/floating-ips",
      requestData
    );
    return response.ip;
  }

  /**
   * Get the user's VPC list
   */
  async getVpcs(): Promise<GetVpcsResponseDto> {
    return this.get<GetVpcsResponseDto>("/api/v2/vpcs");
  }

  /**
   * Get the list of managed database clusters
   */
  async getDatabaseClusters(): Promise<DatabaseCluster[]> {
    const response = await this.get<{ dbs: DatabaseCluster[] }>(
      "/api/v1/databases"
    );
    return response.dbs || [];
  }

  /**
   * Get a managed database cluster by ID
   */
  async getDatabaseCluster(clusterId: string): Promise<DatabaseCluster> {
    const response = await this.get<{ db: DatabaseCluster }>(
      `/api/v1/databases/${clusterId}`
    );
    return response.db;
  }

  /**
   * Get the users of a database cluster
   */
  async getDatabaseUsers(clusterId: string): Promise<DatabaseUser[]> {
    const response = await this.get<{ admins: DatabaseUser[] }>(
      `/api/v1/databases/${clusterId}/admins`
    );
    return response.admins || [];
  }

  /**
   * Get the databases (instances) of a database cluster
   */
  async getDatabaseInstances(clusterId: string): Promise<DatabaseInstance[]> {
    const response = await this.get<{ instances: DatabaseInstance[] }>(
      `/api/v1/databases/${clusterId}/instances`
    );
    return response.instances || [];
  }

  /**
   * Create a new virtual private cloud (VPC)
   */
  async createVpc(
    availabilityZone: AvailabilityZones,
    name: string,
    subnetV4: string
  ): Promise<Vpc> {
    const requestData: CreateVpcRequestDto = {
      availability_zone: availabilityZone,
      name: name,
      subnet_v4: subnetV4,
    };

    const response = await this.post<CreateVpcResponseDto>(
      "/api/v2/vpcs",
      requestData
    );
    return response.vpc;
  }

  /**
   * Create a new database
   */
  async createDatabase({
    name,
    type,
    presetId,
    availabilityZone,
    adminPassword,
    floatingIp,
    vpcId,
    hashType,
  }: CreateDbParams): Promise<Database> {
    const requestData: CreateDatabaseRequestDto = {
      admin: {
        password: adminPassword,
        for_all: false,
      },
      name: name,
      type: type,
      preset_id: presetId,
      availability_zone: availabilityZone,
      hash_type: hashType,
      auto_backups: {
        copy_count: 1,
        creation_start_at: new Date().toISOString(),
        interval: "day",
        day_of_week: 5,
      },
      network: {
        floating_ip: floatingIp,
        id: vpcId,
      },
    };

    const response = await this.post<CreateDatabaseResponseDto>(
      "/api/v1/databases",
      requestData
    );
    return response.db;
  }

  /**
   * Get the list of database presets
   */
  async getDatabasePresets(): Promise<DatabasePreset[]> {
    const response = await this.get<DatabasePresetsResponse>(
      "/api/v2/presets/dbs"
    );
    return response.databases_presets;
  }
}

export const dbaasApiClient: DbaasApiClient = new DbaasApiClient();
