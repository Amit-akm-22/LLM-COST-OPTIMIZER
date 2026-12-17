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

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60_000,
  headers: {
    'Content-Type': 'application/json',
  },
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
  return data;
}

export async function fetchModelsApi(): Promise<{
  meta: CatalogueMetadata;
  models: ModelCatalogueItem[];
}> {
  const { data } = await apiClient.get('/models');
  return data;
}

export async function parsePlainEnglishIntakeApi(
  description: string,
): Promise<IntakeParseResponse> {
  const { data } = await apiClient.post('/intake/parse', { description });
  return data;
}

export async function analyzeWorkloadsApi(params: {
  workloads: WorkloadLineInput[];
  preferSameProvider: boolean;
  enableModelDowngrade?: boolean;
  enableSmartRouting?: boolean;
  enableCommittedCapacity?: boolean;
}): Promise<OptimizationAnalysisResult> {
  const { data } = await apiClient.post('/optimizer/analyze', params);
  return data;
}

export async function createShareReportApi(params: {
  workloads: WorkloadLineInput[];
  preferSameProvider: boolean;
  enableModelDowngrade?: boolean;
  enableSmartRouting?: boolean;
  enableCommittedCapacity?: boolean;
}): Promise<{ report: PublicReportDto; shareUrl: string }> {
  const { data } = await apiClient.post('/reports', params);
  return data;
}

export async function fetchPublicReportApi(publicId: string): Promise<PublicReportDto> {
  const { data } = await apiClient.get(`/reports/${encodeURIComponent(publicId)}`);
  return data;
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
  return data;
}
