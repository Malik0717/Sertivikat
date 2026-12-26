import React, { useState } from 'react';
import { DatabaseBackup, LogOut, Smartphone, ShieldCheck, X } from 'lucide-react';
import { AuthState } from '../types/studio';
import { studioApi } from '../lib/api';

interface AuthModalProps {
  open: boolean;
  initialTab?: 'account' | 'apk';
  auth: AuthState;
  onClose: () => void;
  onAuthSuccess: (token: string, user: NonNullable<AuthState['user']>) => void;
  onLogout: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialTab = 'account',
  auth,
  onClose,
  onAuthSuccess,
  onLogout,
}) => {
  const [tab, setTab] = useState<'account' | 'apk'>(initialTab);
  const [username, setUsername] = useState('admin');
  const [displayName, setDisplayName] = useState('Admin Percetakan');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [backupStatus, setBackupStatus] = useState('');
  const [backingUp, setBackingUp] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const isSetup = auth.needsSetup && !auth.passcodeOverride && auth.mode !== 'authenticated';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = isSetup
        ? await studioApi.setupAdmin({ username, displayName, password })
        : await studioApi.login({ username, password });
      onAuthSuccess(res.token, res.user);
      setPassword('');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentikasi gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1B18]/45 p-4">
      <div className="w-full max-w-lg bg-[#FAF8F4] border border-[#D8D2C7] shadow-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#D8D2C7]">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setTab('account')}
              className={`text-sm font-semibold pb-0.5 border-b-2 transition-colors whitespace-nowrap ${
                tab === 'account'
                  ? 'border-[#1F4E46] text-[#1B1B18]'
                  : 'border-transparent text-[#5C5A54] hover:text-[#1B1B18]'
              }`}
            >
              Akses Admin / Studio
            </button>
            <button
              onClick={() => setTab('apk')}
              className={`text-sm font-semibold pb-0.5 border-b-2 transition-colors whitespace-nowrap ${
                tab === 'apk'
                  ? 'border-[#1F4E46] text-[#1B1B18]'
                  : 'border-transparent text-[#5C5A54] hover:text-[#1B1B18]'
              }`}
            >
              Build APK Android
            </button>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#5C5A54] hover:text-[#1B1B18]">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {tab === 'account' ? (
          <div className="p-5">
            {auth.mode === 'authenticated' && auth.user ? (
              <div className="space-y-4">
                <div className="p-4 border border-[#D8D2C7] bg-white flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-[#1F4E46] shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="text-sm font-semibold text-[#1B1B18]">{auth.user.displayName}</p>
                    <p className="text-xs text-[#5C5A54] font-mono mt-0.5">
                      @{auth.user.username} · {auth.user.role}
                    </p>
                    <p className="text-xs text-[#5C5A54] mt-2">
                      Penyimpanan server SQLite dan publikasi batch verifikasi QR aktif untuk sesi ini.
                    </p>
                  </div>
                </div>
                {backupStatus && (
                  <p className="text-[11px] font-mono text-[#1F4E46] bg-[#1F4E46]/8 px-3 py-2 border border-[#1F4E46]/20">
                    {backupStatus}
                  </p>
                )}
                <div className="flex flex-wrap justify-between gap-2">
                  <button
                    type="button"
                    disabled={backingUp}
                    onClick={async () => {
                      setBackingUp(true);
                      setBackupStatus('');
                      try {
                        const res = await studioApi.triggerBackup('manual');
                        setBackupStatus(
                          `Backup tersimpan: ${res.filename} (${Math.max(1, Math.round(res.sizeBytes / 1024))} KB)`
                        );
                      } catch (err) {
                        setBackupStatus(
                          err instanceof Error ? err.message : 'Gagal membuat backup.'
                        );
                      } finally {
                        setBackingUp(false);
                      }
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1F4E46] border border-[#D8D2C7] bg-white hover:border-[#1F4E46]"
                  >
                    <DatabaseBackup className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {backingUp ? 'Membuat Backup...' : 'Backup Database'}
                  </button>
                  <button
                    onClick={() => {
                      onLogout();
                      onClose();
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#B84A39] border border-[#D8D2C7] bg-white hover:bg-[#FAF8F4]"
                  >
                    <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Keluar ke Mode Lokal
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <p className="text-xs text-[#5C5A54] leading-relaxed">
                  {isSetup
                    ? 'Pengaturan awal pertama kali: buat akun Admin Studio untuk menyimpan proyek ke database SQLite dan menerbitkan kode verifikasi QR sertifikat.'
                    : auth.passcodeOverride
                      ? 'Server menggunakan ADMIN_PASSCODE dari environment. Masukkan passcode admin untuk mengaktifkan sinkronisasi SQLite.'
                      : 'Masuk sebagai Admin/Desainer untuk menyimpan ke SQLite server, atau lanjutkan bekerja langsung dalam mode akses cepat lokal (IndexedDB).'}
                </p>

                <div>
                  <label className="block text-xs font-medium text-[#1B1B18] mb-1">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                  />
                </div>

                {isSetup && (
                  <div>
                    <label className="block text-xs font-medium text-[#1B1B18] mb-1">
                      Nama Tampilan
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#1B1B18] mb-1">
                    {auth.passcodeOverride ? 'Passcode Admin' : 'Kata Sandi'}
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={isSetup ? 8 : 1}
                    placeholder={isSetup ? 'Minimal 8 karakter' : 'Masukkan kata sandi'}
                    className="w-full px-3 py-2 text-sm bg-white border border-[#D8D2C7] focus:outline-none focus:border-[#1F4E46]"
                  />
                </div>

                {error && <p className="text-xs text-[#B84A39]">{error}</p>}

                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-2 text-xs font-medium text-[#5C5A54] hover:text-[#1B1B18]"
                  >
                    Lanjut Mode Lokal
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 text-xs font-medium bg-[#1F4E46] text-[#FAF8F4] hover:bg-[#173c36]"
                  >
                    {loading ? 'Memproses...' : isSetup ? 'Aktifkan Admin Studio' : 'Masuk'}
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div className="flex items-start gap-3">
              <Smartphone className="w-5 h-5 text-[#1F4E46] shrink-0 mt-0.5" strokeWidth={1.5} />
              <p className="text-xs text-[#5C5A54] leading-relaxed">
                CetakStudio sudah dilengkapi <span className="font-mono text-[#1B1B18]">capacitor.config.ts</span> serta
                jembatan native <span className="font-mono text-[#1B1B18]">Filesystem</span> dan{' '}
                <span className="font-mono text-[#1B1B18]">Share</span> untuk menyimpan PDF/PNG/ZIP langsung di Android.
              </p>
            </div>
            <pre className="p-3.5 bg-[#1B1B18] text-[#FAF8F4] font-mono text-[11px] leading-relaxed overflow-x-auto">
{`npm install -D @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
npx cap open android`}
            </pre>
            <p className="text-[11px] text-[#5C5A54]">
              Di Android Studio, pilih Build &gt; Build Bundle(s) / APK(s) &gt; Build APK(s).
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
