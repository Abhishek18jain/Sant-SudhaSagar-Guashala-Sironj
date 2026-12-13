import type {
  AdminDTO,
  ApiErrorBody,
  ApiSuccess,
  ChatConfigDTO,
  ChatRequestInput,
  ChatResponseDTO,
  ContactInput,
  ContactMessageDTO,
  ContentKey,
  ContentMap,
  DashboardDTO,
  GalleryImageDTO,
  GalleryUpdateInput,
  LoginInput,
  MediaAsset,
  PageMeta,
  PostDTO,
  PostInput,
  ProfileInput,
  PublicSiteDTO,
  SiteSettings,
  TeamMemberDTO,
  TeamMemberInput,
  ChangePasswordInput,
} from '@jeevdaya/shared';

import { buildApiUrl } from '../config/api';

export interface HealthStatusDTO {
  status: 'ok' | 'degraded';
  dbConnected: boolean;
  mediaProvider: 'cloudinary' | 'local';
  timestamp: string;
}

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: { path: string; message: string }[];

  constructor(status: number, body?: ApiErrorBody['error']) {
    super(body?.message || `Request failed (${status})`);
    this.status = status;
    this.code = body?.code || 'REQUEST_FAILED';
    this.details = body?.details;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<{ data: T; meta?: PageMeta }> {
  const isFormData = init?.body instanceof FormData;
  const hasJsonBody = init?.body !== undefined && !isFormData;
  const res = await fetch(buildApiUrl(path), {
    credentials: 'include',
    ...init,
    headers: {
      ...(hasJsonBody ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers ?? {}),
    },
  });

  let json: ApiSuccess<T> | ApiErrorBody | null = null;
  try {
    json = (await res.json()) as ApiSuccess<T> | ApiErrorBody;
  } catch {
    // non-json error response
  }

  if (!res.ok || !json || !json.success) {
    throw new ApiClientError(res.status, json && !json.success ? json.error : undefined);
  }
  return { data: json.data, meta: json.meta };
}

function uploadWithProgress<T>(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', buildApiUrl(path));
    xhr.withCredentials = true;

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
      }
    };

    xhr.onload = () => {
      let json: ApiSuccess<T> | ApiErrorBody | null = null;
      try {
        json = JSON.parse(xhr.responseText) as ApiSuccess<T> | ApiErrorBody;
      } catch {
        // non-json response
      }
      if (xhr.status >= 200 && xhr.status < 300 && json && json.success) {
        onProgress?.(100);
        resolve(json.data);
      } else {
        reject(new ApiClientError(xhr.status, json && !json.success ? json.error : undefined));
      }
    };

    xhr.onerror = () => reject(new ApiClientError(0, { code: 'NETWORK_ERROR', message: 'Network error during upload' }));
    xhr.send(formData);
  });
}

function qs(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  });
  const str = sp.toString();
  return str ? `?${str}` : '';
}

export const api = {
  // Health & Diagnostics
  getHealth: () => request<HealthStatusDTO>('/api/health').then((r) => r.data),

  // Public & Bootstrap
  getBootstrap: () => request<PublicSiteDTO>('/api/settings/bootstrap').then((r) => r.data),
  getSettings: () => request<SiteSettings>('/api/settings').then((r) => r.data),
  updateSettings: (body: SiteSettings) =>
    request<SiteSettings>('/api/settings', { method: 'PUT', body: JSON.stringify(body) }).then((r) => r.data),

  getContent: <K extends ContentKey>(key: K) =>
    request<{ key: K; data: ContentMap[K] }>(`/api/content/${key}`).then((r) => r.data.data),
  getAllContent: () => request<ContentMap>('/api/content').then((r) => r.data),
  updateContent: <K extends ContentKey>(key: K, data: ContentMap[K]) =>
    request<{ key: K; data: ContentMap[K] }>(`/api/content/${key}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }).then((r) => r.data.data),

  // Blogs
  listBlogs: (params: { page?: number; limit?: number; q?: string } = {}) =>
    request<PostDTO[]>(`/api/blogs${qs(params)}`),
  getBlogBySlug: (slug: string) =>
    request<PostDTO>(`/api/blogs/${encodeURIComponent(slug)}`).then((r) => r.data),
  listAdminBlogs: (params: { page?: number; limit?: number; q?: string; status?: string } = {}) =>
    request<PostDTO[]>(`/api/blogs/admin/list${qs(params)}`),
  getAdminBlog: (id: string) => request<PostDTO>(`/api/blogs/admin/${id}`).then((r) => r.data),
  createBlog: (body: PostInput) =>
    request<PostDTO>('/api/blogs', { method: 'POST', body: JSON.stringify(body) }).then((r) => r.data),
  updateBlog: (id: string, body: PostInput) =>
    request<PostDTO>(`/api/blogs/${id}`, { method: 'PUT', body: JSON.stringify(body) }).then((r) => r.data),
  deleteBlog: (id: string) =>
    request<{ deleted: boolean }>(`/api/blogs/${id}`, { method: 'DELETE' }).then((r) => r.data),

  // Gallery
  listGallery: (params: { page?: number; limit?: number; category?: string; featured?: boolean } = {}) =>
    request<GalleryImageDTO[]>(`/api/gallery${qs(params)}`),
  uploadGallery: (formData: FormData, onProgress?: (percent: number) => void) =>
    uploadWithProgress<GalleryImageDTO[]>('/api/gallery', formData, onProgress),
  updateGalleryImage: (id: string, body: GalleryUpdateInput) =>
    request<GalleryImageDTO>(`/api/gallery/${id}`, { method: 'PUT', body: JSON.stringify(body) }).then((r) => r.data),
  deleteGalleryImage: (id: string) =>
    request<{ deleted: boolean }>(`/api/gallery/${id}`, { method: 'DELETE' }).then((r) => r.data),

  // Team
  listPublicTeam: () => request<TeamMemberDTO[]>('/api/team').then((r) => r.data),
  listAdminTeam: () => request<TeamMemberDTO[]>('/api/team/admin/list').then((r) => r.data),
  createTeamMember: (body: TeamMemberInput) =>
    request<TeamMemberDTO>('/api/team', { method: 'POST', body: JSON.stringify(body) }).then((r) => r.data),
  updateTeamMember: (id: string, body: TeamMemberInput) =>
    request<TeamMemberDTO>(`/api/team/${id}`, { method: 'PUT', body: JSON.stringify(body) }).then((r) => r.data),
  deleteTeamMember: (id: string) =>
    request<{ deleted: boolean }>(`/api/team/${id}`, { method: 'DELETE' }).then((r) => r.data),

  // Contact
  submitContact: (body: ContactInput) =>
    request<{ _id: string; received: boolean }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(body),
    }).then((r) => r.data),
  listMessages: (params: { page?: number; limit?: number; read?: string } = {}) =>
    request<ContactMessageDTO[]>(`/api/contact${qs(params)}`),
  markMessageRead: (id: string, read: boolean) =>
    request<ContactMessageDTO>(`/api/contact/${id}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ read }),
    }).then((r) => r.data),
  deleteMessage: (id: string) =>
    request<{ deleted: boolean }>(`/api/contact/${id}`, { method: 'DELETE' }).then((r) => r.data),

  // Media upload
  uploadMedia: (
    file: File,
    folder: 'blogs' | 'gallery' | 'team' | 'content' = 'content',
    onProgress?: (percent: number) => void,
  ) => {
    const fd = new FormData();
    fd.append('image', file);
    fd.append('folder', folder);
    return uploadWithProgress<MediaAsset>('/api/media/upload', fd, onProgress);
  },

  // Auth & Dashboard
  getMe: () => request<AdminDTO>('/api/auth/me').then((r) => r.data),
  login: (body: LoginInput) =>
    request<AdminDTO>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }).then((r) => r.data),
  logout: () => request<{ loggedOut: boolean }>('/api/auth/logout', { method: 'POST' }).then((r) => r.data),
  updateProfile: (body: ProfileInput) =>
    request<AdminDTO>('/api/auth/profile', { method: 'PUT', body: JSON.stringify(body) }).then((r) => r.data),
  changePassword: (body: ChangePasswordInput) =>
    request<{ updated: boolean }>('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(body),
    }).then((r) => r.data),
  getDashboard: () => request<DashboardDTO>('/api/dashboard').then((r) => r.data),

  // Gaushala Seva Assistant (Public Chatbot)
  getChatConfig: () => request<ChatConfigDTO>('/api/chat/config').then((r) => r.data),
  sendChatMessage: (body: ChatRequestInput) =>
    request<ChatResponseDTO>('/api/chat', {
      method: 'POST',
      body: JSON.stringify(body),
    }).then((r) => r.data),
};
