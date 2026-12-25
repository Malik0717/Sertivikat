import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { saveAs } from 'file-saver';

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/**
 * Menyimpan file hasil ekspor (PDF, PNG, ZIP) secara native di Android APK
 * melalui Capacitor Filesystem + Share, atau mengunduh langsung di browser web.
 */
export async function saveOrShareBlob(blob: Blob, filename: string): Promise<'web' | 'native'> {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');

  if (Capacitor.isNativePlatform()) {
    try {
      const base64Data = await blobToBase64(blob);
      const written = await Filesystem.writeFile({
        path: `CetakStudio/${safeName}`,
        data: base64Data,
        directory: Directory.Cache,
        recursive: true,
      });
      await Share.share({
        title: safeName,
        text: `File hasil cetak dari CetakStudio: ${safeName}`,
        url: written.uri,
        dialogTitle: 'Simpan atau Bagikan File',
      });
      return 'native';
    } catch {
      saveAs(blob, safeName);
      return 'web';
    }
  }

  saveAs(blob, safeName);
  return 'web';
}
