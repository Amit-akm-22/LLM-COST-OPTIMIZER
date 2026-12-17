import axios, { type AxiosError } from 'axios';
import type {
  CatalogueMetadata,
  DailyBudgetStatus,
  IntakeParseResponse,
  LeadCaptureResponse,
  ModelCatalogueItem,
  OptimizationAnalysisResult,
  PublicReportDto,
  WorkloadLineInput,
} from '../types/optimizer';

export function normalizeApiBaseUrl(rawUrl: string | undefined): string {
  const trimmed = (rawUrl || '/api').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return '/api';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.pathname === '' || parsed.pathname === '/') {
        return `${parsed.origin}/api`;
      }
    } catch {
      // Fall back to trimmed string below if URL parsing fails
    }
  }
  return trimmed;
}

export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function buildNonJsonApiErrorMessage(
  apiBaseUrl: string = API_BASE_URL,
  isProd: boolean = import.meta.env.PROD,
): string {
  if (isProd && apiBaseUrl.startsWith('/')) {
    return 'Backend API returned HTML instead of JSON. Set VITE_API_BASE_URL in Vercel Environment Variables to your deployed Render backend URL (e.g. https://your-service.onrender.com/api) and redeploy.';
  }
  return 'Backend API returned an unexpected non-JSON response. Confirm the TokenPilot Express server is running and reachable.';
}

export function assertJsonPayload(
  data: unknown,
  apiBaseUrl: string = API_BASE_URL,
  isProd: boolean = import.meta.env.PROD,
): Record<string, unknown> {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error(buildNonJsonApiErrorMessage(apiBaseUrl, isProd));
  }
  return data as Record<string, unknown>;
}

export function parseModelsPayload(
  data: unknown,
  apiBaseUrl: string = API_BASE_URL,
  isProd: boolean = import.meta.env.PROD,
): {
  meta: CatalogueMetadata;
  models: ModelCatalogueItem[];
} {
  const obj = assertJsonPayload(data, apiBaseUrl, isProd);
  if (!Array.isArray(obj.models) || typeof obj.meta !== 'object' || obj.meta === null) {
    throw new Error(buildNonJsonApiErrorMessage(apiBaseUrl, isProd));
  }
  return {
    meta: obj.meta as CatalogueMetadata,
    models: obj.models as ModelCatalogueItem[],
  };
}

apiClient.interceptors.response.use((response) => {
  assertJsonPayload(response.data);
  return response;
});

export interface ApiErrorInfo {
  message: string;
  code?: string;
  status?: number;
}

export function extractApiError(error: unknown): ApiErrorInfo {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{ error?: string; code?: string }>;
    if (axiosErr.code === 'ECONNABORTED') {
      return {
        message: 'Request timed out (backend cold-start or network delay). Please try again.',
        code: 'TIMEOUT',
      };
    }
    if (!axiosErr.response) {
      return {
        message: import.meta.env.PROD
          ? 'Could not reach the TokenPilot backend API (it may still be waking up on Render free tier). Please wait a moment and try again.'
          : 'Could not reach the TokenPilot API server on port 4000. Run "npm run dev" from the project root so both backend and frontend start.',
        code: 'NETWORK_ERROR',
      };
    }
    const serverErrorMsg =
      typeof axiosErr.response.data === 'object' && axiosErr.response.data?.error
        ? axiosErr.response.data.error
        : null;
    if (!serverErrorMsg && axiosErr.response.status >= 500) {
      return {
        message: import.meta.env.PROD
          ? 'Backend API server returned a temporary error or is waking up. Please retry shortly.'
          : 'Backend API server is unreachable or returned HTTP 500. Make sure the Express API is running on port 4000 ("npm run dev" from root).',
        code: 'PROXY_OR_SERVER_ERROR',
        status: axiosErr.response.status,
      };
    }
    return {
      message: serverErrorMsg || 'Request failed. Please check your inputs.',
      code:
        typeof axiosErr.response.data === 'object' ? axiosErr.response.data?.code : undefined,
      status: axiosErr.response.status,
    };
  }
  if (error instanceof Error) {
    return { message: error.message };
  }
  return { message: 'Unexpected error occurred.' };
}

export async function fetchHealthApi(): Promise<{
  status: string;
  aiEnabled: boolean;
  database: string;
  aiDailyBudget: DailyBudgetStatus;
}> {
  const { data } = await apiClient.get('/health');
  const obj = assertJsonPayload(data);
  if (typeof obj.status !== 'string') {
    throw new Error(buildNonJsonApiErrorMessage());
  }
  return obj as {
    status: string;
    aiEnabled: boolean;
    database: string;
    aiDailyBudget: DailyBudgetStatus;
  };
}

export async function fetchModelsApi(): Promise<{
  meta: CatalogueMetadata;
  models: ModelCatalogueItem[];
}> {
  const { data } = await apiClient.get('/models');
  return parseModelsPayload(data);
}

export async function parsePlainEnglishIntakeApi(
  description: string,
): Promise<IntakeParseResponse> {
  const { data } = await apiClient.post('/intake/parse', { description });
  const obj = assertJsonPayload(data);
  if (!Array.isArray(obj.workloads)) {
    throw new Error(buildNonJsonApiErrorMessage());
  }
  return obj as unknown as IntakeParseResponse;
}

export async function analyzeWorkloadsApi(params: {
  workloads: WorkloadLineInput[];
  preferSameProvider: boolean;
  enableModelDowngrade?: boolean;
  enableSmartRouting?: boolean;
  enableCommittedCapacity?: boolean;
}): Promise<OptimizationAnalysisResult> {
  const { data } = await apiClient.post('/optimizer/analyze', params);
  const obj = assertJsonPayload(data);
  if (!Array.isArray(obj.workloads) || typeof obj.totals !== 'object' || obj.totals === null) {
    throw new Error(buildNonJsonApiErrorMessage());
  }
  return obj as unknown as OptimizationAnalysisResult;
}

export async function createShareReportApi(params: {
  workloads: WorkloadLineInput[];
  preferSameProvider: boolean;
  enableModelDowngrade?: boolean;
  enableSmartRouting?: boolean;
  enableCommittedCapacity?: boolean;
}): Promise<{ report: PublicReportDto; shareUrl: string }> {
  const { data } = await apiClient.post('/reports', params);
  const obj = assertJsonPayload(data);
  if (!obj.report || typeof obj.report !== 'object') {
    throw new Error(buildNonJsonApiErrorMessage());
  }
  return obj as unknown as { report: PublicReportDto; shareUrl: string };
}

export async function fetchPublicReportApi(publicId: string): Promise<PublicReportDto> {
  const { data } = await apiClient.get(`/reports/${encodeURIComponent(publicId)}`);
  const obj = assertJsonPayload(data);
  if (
    !Array.isArray(obj.workloads) ||
    typeof obj.totals !== 'object' ||
    obj.totals === null ||
    typeof obj.publicId !== 'string'
  ) {
    throw new Error(buildNonJsonApiErrorMessage());
  }
  return obj as unknown as PublicReportDto;
}

export async function submitLeadApi(payload: {
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
  reportPublicId?: string;
  notifyPriceDrops?: boolean;
  website?: string;
}): Promise<LeadCaptureResponse> {
  const { data } = await apiClient.post('/leads', payload);
  const obj = assertJsonPayload(data);
  if (typeof obj.leadId !== 'string' || typeof obj.emailSent !== 'boolean') {
    throw new Error(buildNonJsonApiErrorMessage());
  }
  return obj as unknown as LeadCaptureResponse;
}
