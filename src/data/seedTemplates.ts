import { TemplateRecord } from '../types/studio';
import {
  BANNER_EXHIBITION_IMG,
  CALENDAR_NUSANTARA_IMG,
  FLYER_WORKSHOP_IMG,
  GENERATED_1200_TEMPLATES,
} from './templateLibrary';
import { PRO_TEMPLATES } from './templateProLibrary';
import { MAGNIFIC_300_TEMPLATES } from './magnificLibrary';
import { ROYAL_VIOLET_200_TEMPLATES } from './royalVioletLibrary';
import { ROYAL_VIOLET_FLYERS_200 } from './royalVioletFlyers';
import { ROYAL_VIOLET_BANNERS_200 } from './royalVioletBanners';
import { ROYAL_VIOLET_CALENDARS_200 } from './royalVioletCalendars';

export { BANNER_EXHIBITION_IMG, CALENDAR_NUSANTARA_IMG, FLYER_WORKSHOP_IMG };

/**
 * Koleksi lengkap 3.100 template profesional siap cetak:
 * - 1.200 koleksi asli (300 per kategori)
 * - 800 koleksi PRO (200 per kategori)
 * - 300 koleksi Magnific sertifikat & piagam baru
 * - 200 koleksi Royal Violet sertifikat bernuansa ungu unik
 * - 200 koleksi Royal Violet flyer bernuansa ungu unik (separuh 4-slide)
 * - 200 koleksi Royal Violet banner bernuansa ungu unik
 * - 200 koleksi Royal Violet kalender bernuansa ungu unik
 */
export const SEED_TEMPLATES: TemplateRecord[] = [
  ...GENERATED_1200_TEMPLATES,
  ...PRO_TEMPLATES,
  ...MAGNIFIC_300_TEMPLATES,
  ...ROYAL_VIOLET_200_TEMPLATES,
  ...ROYAL_VIOLET_FLYERS_200,
  ...ROYAL_VIOLET_BANNERS_200,
  ...ROYAL_VIOLET_CALENDARS_200,
];
