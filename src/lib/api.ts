import {
  BulkBatchRecord,
  CertificateRecord,
  HolidayRecord,
  ProjectRecord,
  StudioDocument,
  TemplateRecord,
} from '../types/studio';
import { offlineStore } from './indexedDb';
import { SEED_TEMPLATES } from '../data/seedTemplates';
import { DEFAULT_INDONESIAN_HOLIDAYS } from './calendar';

// Session token held strictly in memory (never localStorage / sessionStorage)
let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

function buildHeaders(extra?: Record<string, string>): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extra,
  };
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

export const studioApi = {
  async getAuthStatus(): Promise<{
    authenticated: boolean;
    user: { id: string; username: string; displayName: string; role: string } | null;
    needsSetup: boolean;
    passcodeOverride: boolean;
  }> {
    try {
      const res = await fetch('/api/auth/status', { headers: buildHeaders() });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return { authenticated: false, user: null, needsSetup: false, passcodeOverride: false };
    }
  },

  async setupAdmin(payload: { username: string; displayName: string; password: string }) {
    const res = await fetch('/api/auth/setup', {
      method: 'POST',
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
      headers: buildHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res));
    return (await res.json()) as {
      token: string;
      user: { id: string; username: string; displayName: string; role: string };
    };
  },

  async listTemplates(): Promise<TemplateRecord[]> {
    try {
      const res = await fetch('/api/templates');
      if (!res.ok) throw new Error();
      const serverList = (await res.json()) as TemplateRecord[];
      const localCustom = (await offlineStore.getTemplates()).filter((t) =>
        t.id.startsWith('tpl-local-')
      );
      return [...localCustom, ...serverList];
    } catch {
      const localCustom = (await offlineStore.getTemplates()).filter((t) =>
        t.id.startsWith('tpl-local-')
      );
      return [...localCustom, ...SEED_TEMPLATES];
    }
  },

  async saveTemplate(payload: {
    name: string;
    category: TemplateRecord['category'];
    description: string;
    doc: StudioDocument;
  }): Promise<{ record: TemplateRecord; savedToServer: boolean }> {
    if (inMemoryToken) {
      const res = await fetch('/api/templates', {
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

  async duplicateTemplate(tpl: TemplateRecord): Promise<{ record: TemplateRecord; savedToServer: boolean }> {
    if (inMemoryToken && !tpl.id.startsWith('tpl-local-')) {
      const res = await fetch(`/api/templates/${encodeURIComponent(tpl.id)}/duplicate`, {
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
      const res = await fetch(`/api/templates/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: buildHeaders(),
      });
      if (!res.ok) throw new Error(await parseError(res));
    }
    await offlineStore.deleteTemplate(id);
  },

  async listProjects(): Promise<ProjectRecord[]> {
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) throw new Error();
      const serverProjects = (await res.json()) as ProjectRecord[];
      const localProjects = (await offlineStore.getProjects()).filter((p) =>
        p.id.startsWith('prj-local-')
      );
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
      const res = await fetch('/api/projects', {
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
      const res = await fetch('/api/holidays');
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
      const res = await fetch('/api/holidays', {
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
      const res = await fetch(`/api/holidays/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: buildHeaders(),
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
    const res = await fetch('/api/batches', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await parseError(res));
    return await res.json();
  },

  async listBatches(): Promise<BulkBatchRecord[]> {
    try {
      const res = await fetch('/api/batches');
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return [];
    }
  },

  async verifyCode(code: string): Promise<{
    verified: boolean;
    certificate?: CertificateRecord;
    docSnapshot?: StudioDocument | null;
    error?: string;
  }> {
    const res = await fetch(`/api/verify/${encodeURIComponent(code)}`);
    const data = await res.json();
    if (!res.ok) {
      return { verified: false, error: data.error || 'Kode tidak ditemukan.' };
    }
    return data;
  },

  async searchPortal(q: string): Promise<CertificateRecord[]> {
    try {
      const res = await fetch(`/api/portal/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  },

  async markDownloaded(code: string): Promise<void> {
    try {
      await fetch(`/api/verify/${encodeURIComponent(code)}/downloaded`, {
        method: 'POST',
      });
    } catch {
      // Ignore analytics error
    }
  },

  async uploadImage(file: File): Promise<string> {
    if (inMemoryToken) {
      const form = new FormData();
      form.append('file', file);
      const res = await fetch('/api/uploads/image', {
        method: 'POST',
        headers: { Authorization: `Bearer ${inMemoryToken}` },
        body: form,
      });
      if (res.ok) {
        const data = (await res.json()) as { url: string };
        return data.url;
      }
    }
    // Fallback to validated local DataURL for offline / local quick-access mode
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
