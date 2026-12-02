import { apiClient } from '@/lib/api-client';
import type { ListQueryParams } from '@/types/pagination';

import {
  adminSupportRequestSchema,
  paginatedAdminRequestsSchema,
  paginatedSupportRequestsSchema,
  supportRequestSchema,
} from '../schemas/request.schema';
import type {
  AdminSupportRequest,
  CreateSupportRequestInput,
  PaginatedAdminRequests,
  PaginatedSupportRequests,
  SupportRequest,
  UpdateableRequestStatus,
} from '../types/request';

function toQueryString(params: ListQueryParams = {}): string {
  const q = new URLSearchParams();
  if (params.page) q.set('page', String(params.page));
  if (params.limit) q.set('limit', String(params.limit));
  if (params.search?.trim()) q.set('search', params.search.trim());
  if (params.requestType) q.set('requestType', params.requestType);
  if (params.status) q.set('status', params.status);
  if (params.unassigned === true) q.set('unassigned', 'true');
  if (params.unassigned === false) q.set('unassigned', 'false');
  if (params.assigneeId) q.set('assigneeId', params.assigneeId);
  const str = q.toString();
  return str ? `?${str}` : '';
}

export async function fetchAllRequestsApi(
  params: ListQueryParams = {},
): Promise<PaginatedAdminRequests> {
  const data = await apiClient<PaginatedAdminRequests>(
    `/requests${toQueryString(params)}`,
  );
  return paginatedAdminRequestsSchema.parse(data);
}

export async function fetchMyRequestsApi(
  params: ListQueryParams = {},
): Promise<PaginatedSupportRequests> {
  const data = await apiClient<PaginatedSupportRequests>(
    `/requests/mine${toQueryString(params)}`,
  );
  return paginatedSupportRequestsSchema.parse(data);
}

export async function fetchRequestByIdApi(
  id: number,
): Promise<AdminSupportRequest> {
  const data = await apiClient<AdminSupportRequest>(`/requests/${id}`);
  return adminSupportRequestSchema.parse(data);
}

export async function fetchMyRequestByIdApi(
  id: number,
): Promise<AdminSupportRequest> {
  const data = await apiClient<AdminSupportRequest>(`/requests/mine/${id}`);
  return adminSupportRequestSchema.parse(data);
}

export async function createSupportRequestApi(
  payload: CreateSupportRequestInput,
  document?: File | null,
): Promise<SupportRequest> {
  const formData = new FormData();
  formData.append('requestType', payload.requestType);
  formData.append('title', payload.title);
  formData.append('zone', payload.zone);
  formData.append('location', payload.location);
  formData.append('description', payload.description ?? '');
  if (payload.selectedAssets?.length) {
    formData.append('selectedAssets', JSON.stringify(payload.selectedAssets));
  }
  if (document) {
    formData.append('document', document);
  }

  const data = await apiClient<SupportRequest>('/requests', {
    method: 'POST',
    body: formData,
  });
  return supportRequestSchema.parse(data);
}

export async function fetchRequestAttachmentApi(
  id: number,
): Promise<{ url: string; fileName: string | null }> {
  return apiClient<{ url: string; fileName: string | null }>(
    `/requests/${id}/attachment`,
  );
}

export async function updateRequestStatusApi(
  id: number,
  status: UpdateableRequestStatus,
  comment: string,
): Promise<SupportRequest> {
  const data = await apiClient<SupportRequest>(`/requests/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, comment }),
  });
  return supportRequestSchema.parse(data);
}

export async function assignRequestApi(
  id: number,
  assigneeId: string,
): Promise<AdminSupportRequest> {
  const data = await apiClient<AdminSupportRequest>(`/requests/${id}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ assigneeId }),
  });
  return adminSupportRequestSchema.parse(data);
}
