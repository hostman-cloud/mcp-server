import { BaseApiClient } from "./client";
import { CreateAppRequestDto } from "../types/dto/create-app-request.dto";
import { CreateAppResponseDto } from "../types/dto/create-app-response.dto";
import { GetPresetsResponseDto } from "../types/dto/get-presets-response.dto";
import { AddVcsProviderRequestDto } from "../types/dto/add-vcs-provider-request.dto";
import { GetVcsProvidersResponseDto } from "../types/dto/get-vcs-providers-response.dto";
import { GetVcsProviderRepositoriesResponseDto } from "../types/dto/get-vcs-provider-repositories-response.dto";
import { AddVcsProviderResponseDto } from "../types/dto/add-vcs-provider-response.dto";
import { GetDeploySettingsResponseDto } from "../types/dto/get-deploy-settings-response.dto";
import {
  App,
  AppActions,
  Deploy,
  UpdateAppSettingsDto,
} from "../types/app.type";

/**
 * API client for Hostman applications
 */
export class AppsApiClient extends BaseApiClient {
  /**
   * Create a new application
   */
  async createApp(appData: CreateAppRequestDto): Promise<CreateAppResponseDto> {
    return this.post<CreateAppResponseDto>("/api/v1/apps", appData);
  }

  /**
   * Get the list of allowed presets
   */
  async getAllowedPresets(): Promise<GetPresetsResponseDto> {
    return this.get<GetPresetsResponseDto>("/api/v1/presets/apps");
  }

  /**
   * Add a VCS provider
   */
  async addVcsProvider(
    params: AddVcsProviderRequestDto
  ): Promise<AddVcsProviderResponseDto> {
    return this.post<AddVcsProviderResponseDto>("/api/v1/vcs-provider", params);
  }

  /**
   * Get the list of VCS providers
   */
  async getVcsProviders(): Promise<GetVcsProvidersResponseDto> {
    return this.get<GetVcsProvidersResponseDto>("/api/v1/vcs-provider");
  }

  /**
   * Get the list of repositories for a VCS provider
   */
  async getVcsProviderRepositories(
    providerId: string
  ): Promise<GetVcsProviderRepositoriesResponseDto> {
    return this.get<GetVcsProviderRepositoriesResponseDto>(
      `/api/v1/vcs-provider/${providerId}`
    );
  }

  /**
   * Get default deploy settings for applications
   */
  async getDeploySettings(): Promise<GetDeploySettingsResponseDto> {
    return this.get<GetDeploySettingsResponseDto>(
      "/api/v1/deploy-settings/apps"
    );
  }

  /**
   * Get the list of applications
   */
  async getApps(): Promise<App[]> {
    const response = await this.get<{ apps: App[] }>("/api/v1/apps");
    return response.apps || [];
  }

  /**
   * Get an application by ID
   */
  async getApp(appId: string): Promise<App> {
    const response = await this.get<{ app: App }>(`/api/v1/apps/${appId}`);
    return response.app;
  }

  /**
   * Get application runtime logs
   */
  async getAppLogs(appId: string): Promise<string[]> {
    const response = await this.get<{ app_logs: string[] }>(
      `/api/v1/apps/${appId}/logs`
    );
    return response.app_logs || [];
  }

  /**
   * Get application statistics for a period (ISO 8601 dates)
   */
  async getAppStatistics(
    appId: string,
    dateFrom: string,
    dateTo: string
  ): Promise<unknown> {
    const query = new URLSearchParams({ date_from: dateFrom, date_to: dateTo });
    return this.get<unknown>(`/api/v1/apps/${appId}/statistics?${query}`);
  }

  /**
   * Get the list of application deploys (newest first)
   */
  async getAppDeploys(appId: string, limit: number): Promise<Deploy[]> {
    const response = await this.get<{ deploys: Deploy[] }>(
      `/api/v1/apps/${appId}/deploys?limit=${limit}`
    );
    return response.deploys || [];
  }

  /**
   * Get the build/deploy logs of one deploy
   */
  async getDeployLogs(
    appId: string,
    deployId: string,
    debug: boolean
  ): Promise<string[]> {
    const response = await this.get<{ deploy_logs: string[] }>(
      `/api/v1/apps/${appId}/deploy/${deployId}/logs?debug=${debug}`
    );
    return response.deploy_logs || [];
  }

  /**
   * Start a deploy (latest commit of the branch, or a given commit)
   */
  async createDeploy(appId: string, commitSha?: string): Promise<unknown> {
    return this.post<unknown>(
      `/api/v1/apps/${appId}/deploy`,
      commitSha ? { commit_sha: commitSha } : {}
    );
  }

  /**
   * Stop a running deploy
   */
  async stopDeploy(appId: string, deployId: string): Promise<unknown> {
    return this.post<unknown>(
      `/api/v1/apps/${appId}/deploy/${deployId}/stop`
    );
  }

  /**
   * Reboot, pause or resume an application
   */
  async updateAppState(appId: string, action: AppActions): Promise<unknown> {
    return this.patch<unknown>(`/api/v1/apps/${appId}/action/${action}`);
  }

  /**
   * Update application settings (commands, branch, auto-deploy, envs)
   */
  async updateAppSettings(
    appId: string,
    settings: UpdateAppSettingsDto
  ): Promise<App> {
    const response = await this.patch<{ app: App }>(
      `/api/v1/apps/${appId}`,
      settings
    );
    return response.app;
  }
}

export const appsApiClient: AppsApiClient = new AppsApiClient();
