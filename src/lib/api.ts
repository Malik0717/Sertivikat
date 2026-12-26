import {
  BulkBatchRecord,
  CertificateRecord,
  DocCategory,
  HolidayRecord,
  ProjectRecord,
  StudioDocument,
  TemplateRecord,
} from '../types/studio';
import { offlineStore } from './indexedDb';
import { SEED_TEMPLATES } from '../data/seedTemplates';
import { DEFAULT_INDONESIAN_HOLIDAYS } from './calendar';

// Access token kept strictly in memory (never localStorage / sessionStorage).
// Long-lived session persistence uses an HttpOnly rotating refresh cookie set by the server.
let inMemoryToken: string | null = null;
let refreshInFlight: Promise<boolean> | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

function buildHeaders(extra?: Record<string, string>, includeJson = true): HeadersInit {
  const headers: Record<string, string> = {
    'X-Requested-With': 'CetakStudio',
    ...extra,
  };
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryToken) {
    headers['Authorization'] = `Bearer ${inMemoryToken}`;
  }
  return headers;
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error || `HTTP ${res.status}`;
  } catch {
    return `HTTP ${res.status}`;
  }
}

async function trySilentRefresh(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'CetakStudio' },
      });
      if (!res.ok) {
        inMemoryToken = null;
        return false;
      }
      const data = (await res.json()) as { token?: string };
      if (data.token) {
        inMemoryToken = data.token;
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(input, { ...init, credentials: 'include' });
  if (res.status !== 401) return res;
  const refreshed = await trySilentRefresh();
  if (!refreshed) return res;
  const nextHeaders = new Headers(init.headers);
  if (inMemoryToken) {
    nextHeaders.set('Authorization', `Bearer ${inMemoryToken}`);
  }
  nextHeaders.set('X-Requested-With', 'CetakStudio');
  return await fetch(input, { ...init, headers: nextHeaders, credentials: 'include' });
}

export interface TemplatePageResponse {
  items: TemplateRecord[];
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
  counts: Record<'all' | DocCategory, number>;
  presets: string[];
}

export interface TemplatePageQuery {
  category?: DocCategory | 'all';
  q?: string;
  style?: string;
  preset?: string;
  sort?: 'curated' | 'name-asc' | 'name-desc';
  limit?: number;
  offset?: number;
}

function queryLocalTemplates(query: TemplatePageQuery, localCustom: TemplateRecord[]): TemplatePageResponse {
  const all = [...localCustom, ...SEED_TEMPLATES];
  const category = query.category || 'all';
  const q = (query.q || '').trim().toLowerCase();
  const styleFilter = query.style || 'all';
  const presetFilter = query.preset || 'all';
  const sortBy = query.sort || 'curated';
  const limit = Math.min(Math.max(query.limit ?? 30, 1), 100);
  const offset = Math.max(query.offset ?? 0, 0);

  const counts: Record<'all' | DocCategory, number> = {
    all: all.length,
    sertifikat: all.filter((t) => t.category === 'sertifikat').length,
    flyer: all.filter((t) => t.category === 'flyer').length,
    banner: all.filter((t) => t.category === 'banner').length,
    kalender: all.filter((t) => t.category === 'kalender').length,
  };

  const byCat = category === 'all' ? all : all.filter((t) => t.category === category);
  const presets = Array.from(new Set(byCat.map((t) => t.doc.spec.presetName))).sort();

  const filtered = byCat.filter((t) => {
    if (styleFilter !== 'all' && !t.description.includes(styleFilter)) return false;
    if (presetFilter !== 'all' && t.doc.spec.presetName !== presetFilter) return false;
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.doc.spec.presetName.toLowerCase().includes(q)
    );
  });

  const sorted =
    sortBy === 'name-asc'
      ? [...filtered].sort((a, b) => a.name.localeCompare(b.name))
      : sortBy === 'name-desc'
        ? [...filtered].sort((a, b) => b.name.localeCompare(a.name))
        : filtered;

  const items = sorted.slice(offset, offset + limit);
  return {
    items,
    total: sorted.length,
    offset,
    limit,
    hasMore: offset + items.length < sorted.length,
    counts,
    presets,
  };
}

export const studioApi = {
  async getAuthStatus(): Promise<{
    authenticated: boolean;
    user: { id: string; username: string; displayName: string; role: string } | null;
    needsSetup: boolean;
    passcodeOverride: boolean;
  }> {
    try {
      const res = await fetch('/api/auth/status', {
        credentials: 'include',
        headers: buildHeaders(undefined, false),
      });
      if (!res.ok) throw new Error();
      const status = (await res.json()) as {
        authenticated: boolean;
        user: { id: string; username: string; displayName: string; role: string } | null;
        needsSetup: boolean;
        passcodeOverride: boolean;
      };
      if (!status.authenticated) {
        // Attempt silent refresh from HttpOnly cookie
        const refreshed = await trySilentRefresh();
        if (refreshed) {
          const retry = await fetch('/api/auth/status', {
            credentials: 'include',
            headers: buildHeaders(undefined, false),
          });
          if (retry.ok) return await retry.json();
        }
      }
      return status;
    } catch {
      return { authenticated: false, user: null, needsSetup: false, passcodeOverride: false };
    }
  },

  async setupAdmin(payload: { username: string; displayName: string; password: string }) {
    const res = await fetch('/api/auth/setup', {
      method: 'POST',
      credentials: 'include',
      headers: buildHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res));
    return (await res.json()) as {
      token: string;
      user: { id: string; username: string; displayName: string; role: string };
    };
  },

  async login(payload: { username: string; password: string }) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: buildHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res));
    return (await res.json()) as {
      token: string;
      user: { id: string; username: string; displayName: string; role: string };
    };
  },

  async logout(): Promise<void> {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(undefined, false),
      });
    } catch {
      // Ignore network error during logout
    }
    inMemoryToken = null;
  },

  async listTemplatesPage(query: TemplatePageQuery = {}): Promise<TemplatePageResponse> {
    const localCustom = (await offlineStore.getTemplates()).filter((t) =>
      t.id.startsWith('tpl-local-')
    );
    try {
      const params = new URLSearchParams();
      if (query.category) params.set('category', query.category);
      if (query.q) params.set('q', query.q);
      if (query.style && query.style !== 'all') params.set('style', query.style);
      if (query.preset && query.preset !== 'all') params.set('preset', query.preset);
      if (query.sort) params.set('sort', query.sort);
      params.set('limit', String(query.limit ?? 30));
      params.set('offset', String(query.offset ?? 0));
      params.set('includeDoc', '1');

      const res = await fetch(`/api/templates?${params.toString()}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as TemplatePageResponse;
      if ((query.offset ?? 0) === 0 && localCustom.length > 0) {
        const cat = query.category || 'all';
        const matchingLocal = localCustom.filter((t) => cat === 'all' || t.category === cat);
        return {
          ...data,
          items: [...matchingLocal, ...data.items],
          total: data.total + matchingLocal.length,
        };
      }
      return data;
    } catch {
      return queryLocalTemplates(query, localCustom);
    }
  },

  async listTemplates(): Promise<TemplateRecord[]> {
    const page = await this.listTemplatesPage({ category: 'all', limit: 60, offset: 0 });
    return page.items;
  },

  async getTemplateById(id: string): Promise<TemplateRecord | null> {
    if (id.startsWith('tpl-local-')) {
      const local = await offlineStore.getTemplates();
      return local.find((t) => t.id === id) ?? null;
    }
    try {
      const res = await fetch(`/api/templates/${encodeURIComponent(id)}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error();
      return (await res.json()) as TemplateRecord;
    } catch {
      return SEED_TEMPLATES.find((t) => t.id === id) ?? null;
    }
  },

  async saveTemplate(payload: {
    name: string;
    category: TemplateRecord['category'];
    description: string;
    doc: StudioDocument;
  }): Promise<{ record: TemplateRecord; savedToServer: boolean }> {
    if (inMemoryToken) {
      const res = await authFetch('/api/templates', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await parseError(res));
      const record = (await res.json()) as TemplateRecord;
      await offlineStore.saveTemplate(record);
      return { record, savedToServer: true };
    }
    const now = new Date().toISOString();
    const localRecord: TemplateRecord = {
      id: `tpl-local-${Date.now()}`,
      name: payload.name,
      category: payload.category,
      description: payload.description,
      isSystem: false,
      doc: payload.doc,
      createdAt: now,
      updatedAt: now,
    };
    await offlineStore.saveTemplate(localRecord);
    return { record: localRecord, savedToServer: false };
  },

  async duplicateTemplate(
    tpl: TemplateRecord
  ): Promise<{ record: TemplateRecord; savedToServer: boolean }> {
    if (inMemoryToken && !tpl.id.startsWith('tpl-local-')) {
      const res = await authFetch(`/api/templates/${encodeURIComponent(tpl.id)}/duplicate`, {
        method: 'POST',
        headers: buildHeaders(),
      });
      if (!res.ok) throw new Error(await parseError(res));
      const record = (await res.json()) as TemplateRecord;
      await offlineStore.saveTemplate(record);
      return { record, savedToServer: true };
    }
    const now = new Date().toISOString();
    const copy: TemplateRecord = {
      ...tpl,
      id: `tpl-local-${Date.now()}`,
      name: `${tpl.name} (Salinan)`,
      isSystem: false,
      doc: JSON.parse(JSON.stringify(tpl.doc)),
      createdAt: now,
      updatedAt: now,
    };
    await offlineStore.saveTemplate(copy);
    return { record: copy, savedToServer: false };
  },

  async deleteTemplate(id: string): Promise<void> {
    if (inMemoryToken && !id.startsWith('tpl-local-')) {
      const res = await authFetch(`/api/templates/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: buildHeaders(undefined, false),
      });
      if (!res.ok) throw new Error(await parseError(res));
    }
    await offlineStore.deleteTemplate(id);
  },

  async listProjects(): Promise<ProjectRecord[]> {
    const localProjects = (await offlineStore.getProjects()).filter((p) =>
      p.id.startsWith('prj-local-')
    );
    if (!inMemoryToken) {
      return await offlineStore.getProjects();
    }
    try {
      const res = await authFetch('/api/projects', {
        headers: buildHeaders(undefined, false),
      });
      if (!res.ok) throw new Error();
      const serverProjects = (await res.json()) as ProjectRecord[];
      return [...localProjects, ...serverProjects];
    } catch {
      return await offlineStore.getProjects();
    }
  },

  async saveProject(payload: {
    id?: string;
    name: string;
    category: ProjectRecord['category'];
    templateId?: string | null;
    doc: StudioDocument;
  }): Promise<{ record: ProjectRecord; savedToServer: boolean }> {
    if (inMemoryToken) {
      const res = await authFetch('/api/projects', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await parseError(res));
      const record = (await res.json()) as ProjectRecord;
      await offlineStore.saveProject(record);
      return { record, savedToServer: true };
    }
    const now = new Date().toISOString();
    const record: ProjectRecord = {
      id: payload.id || `prj-local-${Date.now()}`,
      name: payload.name,
      category: payload.category,
      templateId: payload.templateId ?? null,
      doc: payload.doc,
      createdAt: now,
      updatedAt: now,
    };
    await offlineStore.saveProject(record);
    return { record, savedToServer: false };
  },

  async listHolidays(): Promise<HolidayRecord[]> {
    try {
      const res = await fetch('/api/holidays', { credentials: 'include' });
      if (!res.ok) throw new Error();
      const serverList = (await res.json()) as HolidayRecord[];
      const localCustom = (await offlineStore.getHolidays()).filter((h) =>
        h.id.startsWith('hol-local-')
      );
      return [...serverList, ...localCustom].sort((a, b) => a.date.localeCompare(b.date));
    } catch {
      const cached = await offlineStore.getHolidays();
      return cached.length > 0 ? cached : DEFAULT_INDONESIAN_HOLIDAYS;
    }
  },

  async saveHoliday(payload: {
    date: string;
    name: string;
    type: HolidayRecord['type'];
  }): Promise<HolidayRecord> {
    if (inMemoryToken) {
      const res = await authFetch('/api/holidays', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await parseError(res));
      const rec = (await res.json()) as HolidayRecord;
      await offlineStore.saveHoliday(rec);
      return rec;
    }
    const localRec: HolidayRecord = {
      id: `hol-local-${Date.now()}`,
      date: payload.date,
      name: payload.name,
      type: payload.type,
      isCustom: true,
    };
    await offlineStore.saveHoliday(localRec);
    return localRec;
  },

  async deleteHoliday(id: string): Promise<void> {
    if (inMemoryToken && !id.startsWith('hol-local-')) {
      const res = await authFetch(`/api/holidays/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: buildHeaders(undefined, false),
      });
      if (!res.ok) throw new Error(await parseError(res));
    }
    await offlineStore.deleteHoliday(id);
  },

  async createBatch(payload: {
    projectName: string;
    numberPattern: string;
    exportFormat: string;
    docSnapshot: StudioDocument;
    records: Array<Record<string, string>>;
  }): Promise<{
    batchId: string;
    totalRecords: number;
    certificates: Array<{ verifyCode: string; recipientName: string; certNumber: string }>;
  }> {
    const res = await authFetch('/api/batches', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res));
    return await res.json();
  },

  async listBatches(): Promise<BulkBatchRecord[]> {
    if (!inMemoryToken) return [];
    try {
      const res = await authFetch('/api/batches', {
        headers: buildHeaders(undefined, false),
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return [];
    }
  },

  async triggerBackup(reason = 'admin'): Promise<{
    filename: string;
    sizeBytes: number;
    schemaVersion: number;
    createdAt: string;
  }> {
    const res = await authFetch('/api/admin/backup', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) throw new Error(await parseError(res));
    return await res.json();
  },

  async verifyCode(code: string): Promise<{
    verified: boolean;
    certificate?: CertificateRecord;
    docSnapshot?: StudioDocument | null;
    error?: string;
  }> {
    const res = await fetch(`/api/verify/${encodeURIComponent(code)}`, {
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok) {
      return { verified: false, error: data.error || 'Kode tidak ditemukan.' };
    }
    return data;
  },

  async searchPortal(q: string): Promise<{ items: CertificateRecord[]; error?: string }> {
    const trimmed = q.trim();
    if (!trimmed) {
      return { items: [] };
    }
    try {
      const res = await fetch(`/api/portal/search?q=${encodeURIComponent(trimmed)}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        return { items: [], error: await parseError(res) };
      }
      return { items: (await res.json()) as CertificateRecord[] };
    } catch {
      return { items: [], error: 'Gagal menghubungi server verifikasi.' };
    }
  },

  async markDownloaded(code: string): Promise<void> {
    try {
      await fetch(`/api/verify/${encodeURIComponent(code)}/downloaded`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'CetakStudio' },
      });
    } catch {
      // Ignore analytics error
    }
  },

  async uploadImage(file: File): Promise<string> {
    if (inMemoryToken) {
      const form = new FormData();
      form.append('file', file);
      const res = await authFetch('/api/uploads/image', {
        method: 'POST',
        headers: { 'X-Requested-With': 'CetakStudio' },
        body: form,
      });
      if (res.ok) {
        const data = (await res.json()) as { url: string };
        return data.url;
      }
    }
    return await new Promise<string>((resolve, reject) => {
      const nameLower = file.name.toLowerCase();
      const validMime = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type);
      const validExt = /\.(png|jpe?g|webp)$/.test(nameLower);
      if (!validMime && !validExt) {
        reject(new Error('Format gambar harus JPG, JPEG, PNG, atau WEBP.'));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        reject(new Error('Ukuran gambar maksimal 5 MB.'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.readAsDataURL(file);
    });
  },
};
