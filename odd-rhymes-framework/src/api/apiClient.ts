import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { config } from '../config/environment';
import { logger } from '../utils/logger';
import { ApiResponse, HttpMethod, RequestOptions } from '../types';

export class ApiClient {
  private readonly client: AxiosInstance;
  private readonly baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl ?? config.api.baseUrl;

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: config.api.timeout,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Framework': 'OddRhymes-QA/1.0',
        ...(config.api.apiKey ? { Authorization: `Bearer ${config.api.apiKey}` } : {}),
      },
    });

    this.attachRequestInterceptor();
    this.attachResponseInterceptor();
  }

  // ── Interceptors ───────────────────────────────────────────

  private attachRequestInterceptor(): void {
    this.client.interceptors.request.use(
      (req: InternalAxiosRequestConfig) => {
        (req as InternalAxiosRequestConfig & { metadata: { startTime: number } }).metadata = {
          startTime: Date.now(),
        };
        logger.info(`→ ${req.method?.toUpperCase()} ${req.baseURL}${req.url}`);
        if (req.params) logger.debug(`  Params: ${JSON.stringify(req.params)}`);
        if (req.data) logger.debug(`  Body  : ${JSON.stringify(req.data)}`);
        return req;
      },
      (error) => {
        logger.error(`Request error: ${String(error)}`);
        return Promise.reject(error);
      }
    );
  }

  private attachResponseInterceptor(): void {
    this.client.interceptors.response.use(
      (res: AxiosResponse) => {
        const req = res.config as AxiosRequestConfig & { metadata: { startTime: number } };
        const duration = Date.now() - (req.metadata?.startTime ?? Date.now());
        logger.info(`← ${res.status} ${res.config.url} (${duration}ms)`);
        return res;
      },
      (error) => {
        if (axios.isAxiosError(error) && error.response) {
          logger.error(
            `← ${error.response.status} ${error.config?.url} — ${JSON.stringify(error.response.data)}`
          );
        } else {
          logger.error(`Network error: ${String(error)}`);
        }
        return Promise.reject(error);
      }
    );
  }

  // ── Core Request Method ────────────────────────────────────

  async request<T>(
    method: HttpMethod,
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const startTime = Date.now();

    const axiosConfig: AxiosRequestConfig = {
      method,
      url: endpoint,
      params: options.params,
      data: options.body,
      timeout: options.timeout ?? config.api.timeout,
      headers: options.headers,
    };

    const response = await this.client.request<T>(axiosConfig);

    return {
      status: response.status,
      data: response.data,
      headers: response.headers as Record<string, string>,
      responseTime: Date.now() - startTime,
    };
  }

  // ── Convenience Methods ────────────────────────────────────

  get<T>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>('GET', endpoint, options);
  }

  post<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>('POST', endpoint, { ...options, body });
  }

  put<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', endpoint, { ...options, body });
  }

  patch<T>(endpoint: string, body: unknown, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', endpoint, { ...options, body });
  }

  delete<T>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', endpoint, options);
  }
}

// Singleton for tests that don't need a custom base URL
export const apiClient = new ApiClient();
