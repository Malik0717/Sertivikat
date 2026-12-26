/**
 * 14 arsitektur desain sertifikat PRO — masing-masing punya komposisi,
 * ornamen, dan hierarki tipografi sendiri (bukan sekadar ganti warna).
 */
import { StudioElement } from '../../types/studio';
import { buildCertArt, buildSealArt, CertArtKind, SealKind } from '../../lib/proArt';
import { BuildCtx, F, IM, LN, QR, R, signatureRow, metaRow, T } from './shared';

export interface CertArchetype {
  id: string;
  name: string;
  art: CertArtKind;
  seal: SealKind;
  build: (ctx: BuildCtx) => StudioElement[];
}

const bg = (ctx: BuildCtx, art: CertArtKind) =>
  IM(ctx, 'Latar Ornamen', buildCertArt(art, ctx.p, ctx.W, ctx.H, ctx.seed), 0, 0, ctx.W, ctx.H, 'cover');

const sealArt = (ctx: BuildCtx, kind: SealKind, size: number, x: number, y: number) =>
  IM(ctx, 'Medali Segel', buildSealArt(kind, ctx.p, ctx.seed), x, y, size, size, 'contain');

/* ── 1. Klasik berornamen emas ───────────────────────────────── */
const ornate: CertArchetype = {
  id: 'ornate',
  name: 'Klasik Ornamen Emas',
  art: 'gold-ornate',
  seal: 'laurel',
  build: (c) => {
    const { W, H, p, th } = c;
    const seal = Math.min(W, H) * 0.155;
    return [
      bg(c, 'gold-ornate'),
      T(c, 'Instansi', W * 0.2, H * 0.115, W * 0.6, H * 0.035, th.org, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.043, color: p.secondary, ls: 180, weight: '600',
      }),
      T(c, 'Kicker', W * 0.2, H * 0.176, W * 0.6, H * 0.028, th.kicker, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.038, color: p.accentDeep, ls: 320, weight: '600',
      }),
      T(c, 'Judul', W * 0.12, H * 0.225, W * 0.76, H * 0.085, th.title, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.098, color: p.primary, weight: '700', lh: 1.15,
      }),
      LN(c, 'Garis Judul', W * 0.42, H * 0.325, W * 0.16, p.accent, 0.7),
      T(c, 'Label Nama', W * 0.3, H * 0.35, W * 0.4, H * 0.026, 'Diberikan kepada', {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.038, style: 'italic', color: p.muted,
      }),
      T(c, 'Nama Penerima', W * 0.1, H * 0.385, W * 0.8, H * 0.1, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.2, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.09, lh: 1.05,
      }),
      LN(c, 'Garis Nama', W * 0.32, H * 0.508, W * 0.36, p.accent, 0.4),
      T(c, 'Keterangan', W * 0.17, H * 0.532, W * 0.66, H * 0.075, th.desc, {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.043, color: p.ink, lh: 1.55,
      }),
      T(c, 'Nama Kegiatan', W * 0.14, H * 0.612, W * 0.72, H * 0.05, th.event, {
        align: 'center', font: F.display, size: Math.min(W, H) * 0.058, weight: '700', color: p.secondary,
      }),
      sealArt(c, 'laurel', seal, W * 0.5 - seal / 2, H * 0.675),
      ...signatureRow(c, H * 0.715, { widthRatio: 0.235, count: 2 }),
      QR(c, 'QR Verifikasi', W * 0.86, H * 0.73, Math.min(W, H) * 0.1, Math.min(W, H) * 0.12, '{{kode}}', p.primary),
      ...metaRow(c, H * 0.93, { size: Math.min(W, H) * 0.031 }),
    ];
  },
};

/* ── 2. Editorial minimalis ──────────────────────────────────── */
const minimal: CertArchetype = {
  id: 'minimal',
  name: 'Editorial Minimalis',
  art: 'platinum-minimal',
  seal: 'monogram',
  build: (c) => {
    const { W, H, p, th } = c;
    return [
      bg(c, 'platinum-minimal'),
      T(c, 'Instansi', W * 0.085, H * 0.115, W * 0.5, H * 0.03, th.org, {
        font: F.grotesk, size: Math.min(W, H) * 0.036, color: p.muted, ls: 220, weight: '600',
      }),
      T(c, 'Index', W * 0.79, H * 0.1, W * 0.12, H * 0.05, '№ 001', {
        align: 'right', font: F.mono, size: Math.min(W, H) * 0.034, color: p.ink,
      }),
      T(c, 'Kicker', W * 0.085, H * 0.24, W * 0.5, H * 0.026, th.kicker, {
        font: F.sans, size: Math.min(W, H) * 0.033, color: p.accentDeep, ls: 300, weight: '700',
      }),
      T(c, 'Judul', W * 0.085, H * 0.275, W * 0.56, H * 0.13, th.title, {
        font: F.display, size: Math.min(W, H) * 0.115, weight: '700', color: p.ink, lh: 1.1,
      }),
      LN(c, 'Garis', W * 0.085, H * 0.425, W * 0.34, p.ink, 0.5),
      T(c, 'Label Nama', W * 0.085, H * 0.445, W * 0.4, H * 0.024, 'DIBERIKAN KEPADA', {
        font: F.grotesk, size: Math.min(W, H) * 0.03, color: p.muted, ls: 260, weight: '600',
      }),
      T(c, 'Nama Penerima', W * 0.085, H * 0.475, W * 0.55, H * 0.09, '{{nama}}', {
        font: F.display, size: Math.min(W, H) * 0.115, color: p.primary, weight: '700', variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.06,
      }),
      T(c, 'Keterangan', W * 0.085, H * 0.585, W * 0.42, H * 0.09, `${th.desc} —`, {
        font: F.sans, size: Math.min(W, H) * 0.038, color: p.muted, lh: 1.7,
      }),
      T(c, 'Nama Kegiatan', W * 0.085, H * 0.645, W * 0.44, H * 0.06, th.event, {
        font: F.sans, size: Math.min(W, H) * 0.043, weight: '700', color: p.ink, lh: 1.35,
      }),
      LN(c, 'Pemisah', W * 0.6, H * 0.24, W * 0.002, p.ink, 0.4, 0.35),
      T(c, 'Detail Tanggal', W * 0.64, H * 0.25, W * 0.28, H * 0.04, 'TANGGAL', {
        font: F.grotesk, size: Math.min(W, H) * 0.028, color: p.muted, ls: 200,
      }),
      T(c, 'Nilai Tanggal', W * 0.64, H * 0.275, W * 0.28, H * 0.035, '{{tanggal}}', {
        font: F.sans, size: Math.min(W, H) * 0.038, weight: '600', color: p.ink,
      }),
      T(c, 'Detail Nomor', W * 0.64, H * 0.33, W * 0.28, H * 0.04, 'NOMOR SERTIFIKAT', {
        font: F.grotesk, size: Math.min(W, H) * 0.028, color: p.muted, ls: 200,
      }),
      T(c, 'Nilai Nomor', W * 0.64, H * 0.355, W * 0.28, H * 0.035, '{{kode}}', {
        font: F.mono, size: Math.min(W, H) * 0.036, color: p.ink,
      }),
      QR(c, 'QR Verifikasi', W * 0.64, H * 0.4, Math.min(W, H) * 0.13, Math.min(W, H) * 0.13, undefined, p.ink),
      ...signatureRow(c, H * 0.74, { widthRatio: 0.2, count: 2, size: Math.min(W, H) * 0.033 }),
    ];
  },
};

/* ── 3. Art Deco ──────────────────────────────────────────────── */
const deco: CertArchetype = {
  id: 'deco',
  name: 'Art Deco Mewah',
  art: 'deco-fan',
  seal: 'starburst',
  build: (c) => {
    const { W, H, p, th } = c;
    const ink = '#F4EDE1';
    return [
      bg(c, 'deco-fan'),
      T(c, 'Instansi', W * 0.2, H * 0.115, W * 0.6, H * 0.028, th.org, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.032, color: p.accent, ls: 340, weight: '600',
      }),
      T(c, 'Kicker', W * 0.2, H * 0.155, W * 0.6, H * 0.03, '— ' + th.kicker + ' —', {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.042, color: ink, ls: 200, weight: '700',
      }),
      T(c, 'Judul', W * 0.1, H * 0.215, W * 0.8, H * 0.11, th.title, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.105, color: p.accent, weight: '700', lh: 1.2,
      }),
      LN(c, 'Garis Kiri', W * 0.16, H * 0.345, W * 0.2, p.accent, 0.5),
      LN(c, 'Garis Kanan', W * 0.64, H * 0.345, W * 0.2, p.accent, 0.5),
      R(c, 'Diamond', W * 0.492, H * 0.337, Math.min(W, H) * 0.016, Math.min(W, H) * 0.016, p.accent, { rotation: 45 }),
      T(c, 'Label Nama', W * 0.3, H * 0.372, W * 0.4, H * 0.024, 'DIBERIKAN KEPADA', {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.028, color: ink, ls: 420,
      }),
      T(c, 'Nama Penerima', W * 0.08, H * 0.405, W * 0.84, H * 0.1, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.19, color: p.accent, variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.085, lh: 1.05,
      }),
      T(c, 'Keterangan', W * 0.18, H * 0.535, W * 0.64, H * 0.065, th.desc, {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.04, color: ink, opacity: 0.9, lh: 1.6,
      }),
      T(c, 'Nama Kegiatan', W * 0.14, H * 0.6, W * 0.72, H * 0.05, th.event, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.05, weight: '700', color: ink,
      }),
      ...signatureRow(c, H * 0.72, { widthRatio: 0.22, ink: p.accent, roleColor: '#DDD5C5', size: Math.min(W, H) * 0.033 }),
      T(c, 'Tanggal', W * 0.4, H * 0.9, W * 0.2, H * 0.03, '{{tanggal}}', {
        align: 'center', font: F.mono, size: Math.min(W, H) * 0.03, color: '#D8CCBD', ls: 80,
      }),
    ];
  },
};

/* ── 4. Botani ─────────────────────────────────────────────────  */
const botanical: CertArchetype = {
  id: 'botanical',
  name: 'Botani Elegan',
  art: 'botanical',
  seal: 'monogram',
  build: (c) => {
    const { W, H, p, th } = c;
    const seal = Math.min(W, H) * 0.14;
    return [
      bg(c, 'botanical'),
      T(c, 'Instansi', W * 0.22, H * 0.145, W * 0.56, H * 0.03, th.org, {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.036, color: p.secondary, ls: 160,
      }),
      T(c, 'Judul', W * 0.14, H * 0.215, W * 0.72, H * 0.1, th.title, {
        align: 'center', font: F.display, size: Math.min(W, H) * 0.1, style: 'italic', color: p.primary, lh: 1.15,
      }),
      T(c, 'Kicker', W * 0.2, H * 0.315, W * 0.6, H * 0.024, th.kicker, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.028, color: p.muted, ls: 300,
      }),
      T(c, 'Label Nama', W * 0.3, H * 0.372, W * 0.4, H * 0.024, 'dengan bangga diberikan kepada', {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.034, style: 'italic', color: p.muted,
      }),
      T(c, 'Nama Penerima', W * 0.08, H * 0.405, W * 0.84, H * 0.095, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.175, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.08, lh: 1.05,
      }),
      LN(c, 'Garis Nama', W * 0.36, H * 0.515, W * 0.28, p.secondary, 0.3, 0.6),
      T(c, 'Keterangan', W * 0.22, H * 0.545, W * 0.56, H * 0.07, th.desc, {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.04, color: p.ink, lh: 1.6,
      }),
      T(c, 'Nama Kegiatan', W * 0.16, H * 0.62, W * 0.68, H * 0.05, th.event, {
        align: 'center', font: F.display, size: Math.min(W, H) * 0.052, weight: '700', style: 'italic', color: p.secondary,
      }),
      sealArt(c, 'monogram', seal, W * 0.5 - seal / 2, H * 0.685),
      ...signatureRow(c, H * 0.72, { widthRatio: 0.22, size: Math.min(W, H) * 0.032 }),
      QR(c, 'QR Verifikasi', W * 0.855, H * 0.76, Math.min(W, H) * 0.085, Math.min(W, H) * 0.11, '{{kode}}', p.primary),
      ...metaRow(c, H * 0.93, { size: Math.min(W, H) * 0.029 }),
    ];
  },
};

/* ── 5. Geometri Islam ────────────────────────────────────────── */
const islamic: CertArchetype = {
  id: 'islamic',
  name: 'Geometri Islam',
  art: 'islamic',
  seal: 'badge',
  build: (c) => {
    const { W, H, p, th } = c;
    const seal = Math.min(W, H) * 0.15;
    return [
      bg(c, 'islamic'),
      T(c, 'Basmalah', W * 0.2, H * 0.1, W * 0.6, H * 0.03, 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ', {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.05, color: p.accent,
      }),
      T(c, 'Instansi', W * 0.2, H * 0.17, W * 0.6, H * 0.03, th.org, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.034, color: p.accent, ls: 280, weight: '600',
      }),
      T(c, 'Judul', W * 0.1, H * 0.225, W * 0.8, H * 0.1, th.title, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.095, color: '#FFFFFF', weight: '700', lh: 1.2,
      }),
      T(c, 'Kicker', W * 0.2, H * 0.325, W * 0.6, H * 0.024, th.kicker, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.027, color: p.accent, ls: 340,
      }),
      T(c, 'Nama Penerima', W * 0.08, H * 0.375, W * 0.84, H * 0.1, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.18, color: '#FFFFFF', variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.08, lh: 1.05,
      }),
      T(c, 'Keterangan', W * 0.18, H * 0.49, W * 0.64, H * 0.075, th.desc, {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.04, color: '#EDE7DA', lh: 1.6,
      }),
      T(c, 'Nama Kegiatan', W * 0.14, H * 0.565, W * 0.72, H * 0.05, th.event, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.048, color: p.accent, weight: '700',
      }),
      sealArt(c, 'badge', seal, W * 0.5 - seal / 2, H * 0.635),
      ...signatureRow(c, H * 0.73, { widthRatio: 0.22, ink: '#EDE7DA', roleColor: p.accent, size: Math.min(W, H) * 0.032 }),
      QR(c, 'QR Verifikasi', W * 0.86, H * 0.75, Math.min(W, H) * 0.085, Math.min(W, H) * 0.11, '{{kode}}', p.primary),
      ...metaRow(c, H * 0.93, { ink: p.accent, size: Math.min(W, H) * 0.029 }),
    ];
  },
};

/* ── 6. Cat air lembut ────────────────────────────────────────── */
const watercolor: CertArchetype = {
  id: 'watercolor',
  name: 'Cat Air Lembut',
  art: 'watercolor',
  seal: 'wax',
  build: (c) => {
    const { W, H, p, th } = c;
    const seal = Math.min(W, H) * 0.12;
    return [
      bg(c, 'watercolor'),
      T(c, 'Instansi', W * 0.2, H * 0.16, W * 0.6, H * 0.03, th.org, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.033, color: p.secondary, ls: 240, weight: '600',
      }),
      T(c, 'Judul', W * 0.1, H * 0.225, W * 0.8, H * 0.1, th.title, {
        align: 'center', font: F.display, size: Math.min(W, H) * 0.1, style: 'italic', color: p.primary, lh: 1.15,
      }),
      T(c, 'Label Nama', W * 0.3, H * 0.345, W * 0.4, H * 0.024, 'diberikan dengan bangga kepada', {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.034, color: p.muted,
      }),
      T(c, 'Nama Penerima', W * 0.08, H * 0.385, W * 0.84, H * 0.1, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.185, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.085, lh: 1.05,
      }),
      T(c, 'Keterangan', W * 0.2, H * 0.515, W * 0.6, H * 0.07, th.desc, {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.04, color: p.ink, lh: 1.6,
      }),
      T(c, 'Nama Kegiatan', W * 0.14, H * 0.59, W * 0.72, H * 0.05, th.event, {
        align: 'center', font: F.display, size: Math.min(W, H) * 0.052, weight: '700', color: p.secondary,
      }),
      ...signatureRow(c, H * 0.7, { widthRatio: 0.22, size: Math.min(W, H) * 0.032 }),
      sealArt(c, 'wax', seal, W * 0.5 - seal / 2, H * 0.66),
      T(c, 'Tanggal', W * 0.35, H * 0.9, W * 0.3, H * 0.03, '{{tanggal}}', {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.032, style: 'italic', color: p.muted,
      }),
    ];
  },
};

/* ── 7. Bauhaus / modern blok ─────────────────────────────────── */
const bauhaus: CertArchetype = {
  id: 'bauhaus',
  name: 'Bauhaus Modern',
  art: 'bauhaus',
  seal: 'starburst',
  build: (c) => {
    const { W, H, p, th } = c;
    const min = Math.min(W, H);
    const panel = W * 0.3;
    const x = panel + W * 0.055;
    const cw = W * 0.56;
    return [
      bg(c, 'bauhaus'),
      T(c, 'Label Vertikal', 0, H * 0.44, panel, H * 0.07, 'SERTIFIKAT', {
        align: 'center', font: F.grotesk, size: min * 0.05, color: p.accent, ls: 460, weight: '700', rotation: -90,
      }),
      T(c, 'Instansi Vertikal', 0, H * 0.9, panel, H * 0.05, th.org, {
        align: 'center', font: F.grotesk, size: min * 0.022, color: '#FFFFFF', ls: 180, rotation: -90, opacity: 0.85,
      }),
      T(c, 'Kicker', x, H * 0.115, cw, H * 0.03, th.kicker, {
        font: F.grotesk, size: min * 0.03, color: p.secondary, ls: 280, weight: '700',
      }),
      T(c, 'Judul', x, H * 0.155, cw, H * 0.16, th.title.toUpperCase(), {
        font: F.grotesk, size: min * 0.105, weight: '700', color: p.ink, lh: 1.08,
      }),
      T(c, 'Nama Penerima', x, H * 0.335, cw, H * 0.08, '{{nama}}', {
        font: F.grotesk, size: min * 0.1, weight: '700', color: p.primary, variableKey: 'nama', autoShrink: true, minSize: min * 0.055,
      }),
      R(c, 'Blok Aksen', x, H * 0.435, W * 0.07, min * 0.009, p.accent),
      T(c, 'Keterangan', x, H * 0.465, cw * 0.95, H * 0.1, th.desc, {
        font: F.sans, size: min * 0.037, color: p.muted, lh: 1.7,
      }),
      T(c, 'Nama Kegiatan', x, H * 0.575, cw, H * 0.07, th.event, {
        font: F.grotesk, size: min * 0.042, weight: '600', color: p.ink, lh: 1.35,
      }),
      ...signatureRow(c, H * 0.78, { widthRatio: 0.2, size: min * 0.031 }),
      QR(c, 'QR Verifikasi', W * 0.8, H * 0.8, min * 0.11, min * 0.11, undefined, p.primary),
      ...metaRow(c, H * 0.93, { size: min * 0.028 }),
    ];
  },
};

/* ── 8. Vintage tiket ─────────────────────────────────────────── */
const vintage: CertArchetype = {
  id: 'vintage',
  name: 'Vintage Klasik',
  art: 'vintage-ticket',
  seal: 'wax',
  build: (c) => {
    const { W, H, p, th } = c;
    return [
      bg(c, 'vintage-ticket'),
      T(c, 'Instansi', W * 0.2, H * 0.13, W * 0.6, H * 0.028, th.org, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.033, color: p.secondary, ls: 300,
      }),
      T(c, 'Judul', W * 0.1, H * 0.185, W * 0.8, H * 0.11, th.title, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.11, color: p.primary, weight: '700', lh: 1.15,
      }),
      T(c, 'Kicker', W * 0.25, H * 0.3, W * 0.5, H * 0.024, '· ' + th.kicker + ' ·', {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.028, color: p.accentDeep, ls: 260,
      }),
      T(c, 'Nama Penerima', W * 0.08, H * 0.35, W * 0.84, H * 0.095, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.17, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.08, lh: 1.05,
      }),
      T(c, 'Keterangan', W * 0.19, H * 0.475, W * 0.62, H * 0.07, th.desc, {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.04, color: p.ink, lh: 1.6,
      }),
      T(c, 'Nama Kegiatan', W * 0.15, H * 0.55, W * 0.7, H * 0.05, th.event, {
        align: 'center', font: F.display, size: Math.min(W, H) * 0.05, weight: '700', color: p.secondary,
      }),
      ...signatureRow(c, H * 0.68, { widthRatio: 0.22, size: Math.min(W, H) * 0.032 }),
      T(c, 'Nomor Besar', W * 0.06, H * 0.83, W * 0.36, H * 0.04, 'No. {{kode}}', {
        font: F.mono, size: Math.min(W, H) * 0.032, color: p.muted, ls: 60,
      }),
      T(c, 'Tanggal Kecil', W * 0.6, H * 0.83, W * 0.34, H * 0.04, '{{tanggal}}', {
        align: 'right', font: F.mono, size: Math.min(W, H) * 0.032, color: p.muted,
      }),
    ];
  },
};

/* ── 9. Luxe gelap ────────────────────────────────────────────── */
const luxe: CertArchetype = {
  id: 'luxe',
  name: 'Luxe Gelap',
  art: 'dark-lux',
  seal: 'laurel',
  build: (c) => {
    const { W, H, p, th } = c;
    const seal = Math.min(W, H) * 0.15;
    return [
      bg(c, 'dark-lux'),
      T(c, 'Instansi', W * 0.2, H * 0.13, W * 0.6, H * 0.028, th.org, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.032, color: p.accent, ls: 320, weight: '600',
      }),
      T(c, 'Kicker', W * 0.25, H * 0.178, W * 0.5, H * 0.024, th.kicker, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.026, color: p.muted, ls: 380,
      }),
      T(c, 'Judul', W * 0.1, H * 0.215, W * 0.8, H * 0.11, th.title, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.1, color: p.accent, weight: '700', lh: 1.2,
      }),
      T(c, 'Nama Penerima', W * 0.08, H * 0.35, W * 0.84, H * 0.105, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.19, color: '#FFFFFF', variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.085, lh: 1.05,
      }),
      LN(c, 'Garis Nama', W * 0.36, H * 0.475, W * 0.28, p.accent, 0.3, 0.7),
      T(c, 'Keterangan', W * 0.19, H * 0.5, W * 0.62, H * 0.075, th.desc, {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.04, color: '#EFE9DC', lh: 1.6,
      }),
      T(c, 'Nama Kegiatan', W * 0.13, H * 0.575, W * 0.74, H * 0.05, th.event, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.048, color: p.accent, weight: '600',
      }),
      sealArt(c, 'laurel', seal, W * 0.5 - seal / 2, H * 0.655),
      ...signatureRow(c, H * 0.735, { widthRatio: 0.21, ink: p.accent, roleColor: '#DDD5C5', size: Math.min(W, H) * 0.031 }),
      QR(c, 'QR Verifikasi', W * 0.855, H * 0.78, Math.min(W, H) * 0.08, Math.min(W, H) * 0.1, '{{kode}}', p.accent),
      ...metaRow(c, H * 0.93, { ink: '#C9C0B1', size: Math.min(W, H) * 0.028 }),
    ];
  },
};

/* ── 10. Split panel ──────────────────────────────────────────── */
const split: CertArchetype = {
  id: 'split',
  name: 'Split Panel',
  art: 'split-panel',
  seal: 'monogram',
  build: (c) => {
    const { W, H, p, th } = c;
    const panel = W * 0.32;
    return [
      bg(c, 'split-panel'),
      T(c, 'Instansi Vertikal', 0, H * 0.55, panel, H * 0.05, th.org, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.026, color: '#FFFFFF', ls: 280, weight: '600', rotation: -90, opacity: 0.9,
      }),
      T(c, 'Label Vertikal', 0, H * 0.24, panel, H * 0.04, 'SERTIFIKAT', {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.03, color: p.accent, ls: 480, rotation: -90, weight: '700',
      }),
      T(c, 'Kicker', panel + W * 0.05, H * 0.15, W * 0.5, H * 0.024, th.kicker, {
        font: F.grotesk, size: Math.min(W, H) * 0.028, color: p.secondary, ls: 300, weight: '700',
      }),
      T(c, 'Judul', panel + W * 0.05, H * 0.185, W * 0.55, H * 0.13, th.title, {
        font: F.display, size: Math.min(W, H) * 0.095, weight: '700', color: p.ink, lh: 1.12,
      }),
      LN(c, 'Garis', panel + W * 0.05, H * 0.335, W * 0.34, p.accent, 0.5),
      T(c, 'Nama Penerima', panel + W * 0.05, H * 0.36, W * 0.56, H * 0.075, '{{nama}}', {
        font: F.display, size: Math.min(W, H) * 0.09, color: p.primary, weight: '700', variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.05,
      }),
      T(c, 'Keterangan', panel + W * 0.05, H * 0.455, W * 0.5, H * 0.08, th.desc, {
        font: F.sans, size: Math.min(W, H) * 0.037, color: p.muted, lh: 1.7,
      }),
      T(c, 'Nama Kegiatan', panel + W * 0.05, H * 0.545, W * 0.52, H * 0.06, th.event, {
        font: F.grotesk, size: Math.min(W, H) * 0.042, weight: '700', color: p.ink, lh: 1.35,
      }),
      ...signatureRow(c, H * 0.72, { widthRatio: 0.2, size: Math.min(W, H) * 0.031 }),
      QR(c, 'QR Verifikasi', W * 0.85, H * 0.75, Math.min(W, H) * 0.09, Math.min(W, H) * 0.1, '{{kode}}', p.primary),
      ...metaRow(c, H * 0.92, { size: Math.min(W, H) * 0.028 }),
    ];
  },
};

/* ── 11. Gradient mesh ────────────────────────────────────────── */
const mesh: CertArchetype = {
  id: 'mesh',
  name: 'Gradient Modern',
  art: 'gradient-mesh',
  seal: 'starburst',
  build: (c) => {
    const { W, H, p, th } = c;
    return [
      bg(c, 'gradient-mesh'),
      T(c, 'Instansi', W * 0.18, H * 0.135, W * 0.64, H * 0.028, th.org, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.03, color: p.secondary, ls: 300, weight: '600',
      }),
      T(c, 'Judul', W * 0.12, H * 0.19, W * 0.76, H * 0.1, th.title, {
        align: 'center', font: F.display, size: Math.min(W, H) * 0.095, weight: '700', color: p.primary, lh: 1.15,
      }),
      T(c, 'Kicker', W * 0.25, H * 0.295, W * 0.5, H * 0.024, th.kicker, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.026, color: p.accentDeep, ls: 320,
      }),
      T(c, 'Nama Penerima', W * 0.1, H * 0.34, W * 0.8, H * 0.095, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.17, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.08, lh: 1.05,
      }),
      T(c, 'Keterangan', W * 0.2, H * 0.465, W * 0.6, H * 0.07, th.desc, {
        align: 'center', font: F.sans, size: Math.min(W, H) * 0.039, color: p.muted, lh: 1.7,
      }),
      T(c, 'Nama Kegiatan', W * 0.14, H * 0.54, W * 0.72, H * 0.05, th.event, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.044, weight: '700', color: p.ink,
      }),
      ...signatureRow(c, H * 0.66, { widthRatio: 0.21, size: Math.min(W, H) * 0.031 }),
      R(c, 'Pil Tanggal', W * 0.36, H * 0.82, W * 0.28, H * 0.055, p.primary, { radius: Math.min(W, H) * 0.03 }),
      T(c, 'Tanggal', W * 0.36, H * 0.835, W * 0.28, H * 0.035, '{{tanggal}}', {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.032, color: '#FFFFFF', ls: 120, weight: '600',
      }),
      QR(c, 'QR Verifikasi', W * 0.075, H * 0.79, Math.min(W, H) * 0.09, Math.min(W, H) * 0.1, '{{kode}}', p.primary),
    ];
  },
};

/* ── 12. Akademik klasik ──────────────────────────────────────── */
const academic: CertArchetype = {
  id: 'academic',
  name: 'Akademik Klasik',
  art: 'academic-crest',
  seal: 'badge',
  build: (c) => {
    const { W, H, p, th } = c;
    const seal = Math.min(W, H) * 0.13;
    return [
      bg(c, 'academic-crest'),
      sealArt(c, 'badge', seal, W * 0.5 - seal / 2, H * 0.075),
      T(c, 'Instansi', W * 0.18, H * 0.225, W * 0.64, H * 0.03, th.org, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.035, color: p.primary, ls: 240, weight: '700',
      }),
      T(c, 'Judul', W * 0.1, H * 0.275, W * 0.8, H * 0.09, th.title, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.088, color: p.primary, weight: '700', lh: 1.2,
      }),
      T(c, 'Kicker', W * 0.22, H * 0.365, W * 0.56, H * 0.024, th.kicker, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.027, color: p.secondary, ls: 300,
      }),
      T(c, 'Nama Penerima', W * 0.08, H * 0.405, W * 0.84, H * 0.09, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.165, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.08, lh: 1.05,
      }),
      T(c, 'Keterangan', W * 0.19, H * 0.515, W * 0.62, H * 0.07, th.desc, {
        align: 'center', font: F.merri, size: Math.min(W, H) * 0.039, color: p.ink, lh: 1.6,
      }),
      T(c, 'Nama Kegiatan', W * 0.14, H * 0.585, W * 0.72, H * 0.05, th.event, {
        align: 'center', font: F.display, size: Math.min(W, H) * 0.05, weight: '700', color: p.secondary,
      }),
      ...signatureRow(c, H * 0.71, { widthRatio: 0.23, size: Math.min(W, H) * 0.032 }),
      ...metaRow(c, H * 0.92, { size: Math.min(W, H) * 0.029 }),
    ];
  },
};

/* ── 13. Swiss grid ───────────────────────────────────────────── */
const swiss: CertArchetype = {
  id: 'swiss',
  name: 'Swiss Grid',
  art: 'swiss-grid',
  seal: 'monogram',
  build: (c) => {
    const { W, H, p, th } = c;
    const min = Math.min(W, H);
    return [
      bg(c, 'swiss-grid'),
      T(c, 'Instansi', W * 0.1, H * 0.1, W * 0.5, H * 0.026, th.org, {
        font: F.grotesk, size: min * 0.029, color: p.ink, ls: 260, weight: '700',
      }),
      T(c, 'Index', W * 0.62, H * 0.085, W * 0.28, H * 0.07, '01', {
        align: 'right', font: F.grotesk, size: min * 0.12, color: p.primary, weight: '700',
      }),
      T(c, 'Kicker', W * 0.1, H * 0.21, W * 0.6, H * 0.024, th.kicker, {
        font: F.mono, size: min * 0.028, color: p.muted, ls: 80,
      }),
      T(c, 'Judul', W * 0.1, H * 0.24, W * 0.7, H * 0.16, th.title, {
        font: F.grotesk, size: min * 0.105, weight: '700', color: p.ink, lh: 1.06,
      }),
      LN(c, 'Garis Tebal', W * 0.1, H * 0.425, W * 0.8, p.ink, 0.9),
      T(c, 'Label Nama', W * 0.1, H * 0.45, W * 0.4, H * 0.022, 'PENERIMA', {
        font: F.mono, size: min * 0.026, color: p.muted, ls: 200,
      }),
      T(c, 'Nama Penerima', W * 0.1, H * 0.473, W * 0.6, H * 0.09, '{{nama}}', {
        font: F.grotesk, size: min * 0.105, weight: '700', color: p.primary, variableKey: 'nama', autoShrink: true, minSize: min * 0.055,
      }),
      T(c, 'Keterangan', W * 0.1, H * 0.59, W * 0.5, H * 0.1, th.desc, {
        font: F.sans, size: min * 0.036, color: p.muted, lh: 1.7,
      }),
      T(c, 'Nama Kegiatan', W * 0.1, H * 0.7, W * 0.55, H * 0.06, th.event, {
        font: F.grotesk, size: min * 0.04, weight: '700', color: p.ink, lh: 1.3,
      }),
      T(c, 'Kolom Tanggal', W * 0.7, H * 0.45, W * 0.2, H * 0.02, 'TANGGAL', {
        font: F.mono, size: min * 0.024, color: p.muted, ls: 160,
      }),
      T(c, 'Nilai Tanggal', W * 0.7, H * 0.473, W * 0.2, H * 0.03, '{{tanggal}}', {
        font: F.sans, size: min * 0.03, color: p.ink, weight: '600',
      }),
      QR(c, 'QR Verifikasi', W * 0.7, H * 0.55, min * 0.15, min * 0.15, '{{kode}}', p.ink),
      ...signatureRow(c, H * 0.82, { widthRatio: 0.19, size: min * 0.03 }),
      ...metaRow(c, H * 0.955, { size: min * 0.026, withDate: false }),
    ];
  },
};

/* ── 14. Potret formal ────────────────────────────────────────── */
const portrait: CertArchetype = {
  id: 'portrait',
  name: 'Floral Bingkai',
  art: 'floral-frame',
  seal: 'rosette-ribbon',
  build: (c) => {
    const { W, H, p, th } = c;
    const seal = Math.min(W, H) * 0.16;
    return [
      bg(c, 'floral-frame'),
      sealArt(c, 'rosette-ribbon', seal, W * 0.5 - seal / 2, H * 0.09),
      T(c, 'Instansi', W * 0.15, H * 0.245, W * 0.7, H * 0.028, th.org, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.033, color: p.secondary, ls: 240, weight: '600',
      }),
      T(c, 'Kicker', W * 0.2, H * 0.285, W * 0.6, H * 0.022, th.kicker, {
        align: 'center', font: F.grotesk, size: Math.min(W, H) * 0.025, color: p.accentDeep, ls: 320,
      }),
      T(c, 'Judul', W * 0.08, H * 0.315, W * 0.84, H * 0.09, th.title, {
        align: 'center', font: F.cinzel, size: Math.min(W, H) * 0.078, color: p.primary, weight: '700', lh: 1.2,
      }),
      LN(c, 'Garis Judul', W * 0.36, H * 0.41, W * 0.28, p.accent, 0.6),
      T(c, 'Label Nama', W * 0.25, H * 0.435, W * 0.5, H * 0.02, 'Diberikan kepada', {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.03, style: 'italic', color: p.muted,
      }),
      T(c, 'Nama Penerima', W * 0.06, H * 0.465, W * 0.88, H * 0.08, '{{nama}}', {
        align: 'center', font: F.script, size: Math.min(W, H) * 0.15, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: Math.min(W, H) * 0.07, lh: 1.05,
      }),
      T(c, 'Keterangan', W * 0.14, H * 0.555, W * 0.72, H * 0.07, th.desc, {
        align: 'center', font: F.serif, size: Math.min(W, H) * 0.034, color: p.ink, lh: 1.65,
      }),
      T(c, 'Nama Kegiatan', W * 0.12, H * 0.625, W * 0.76, H * 0.05, th.event, {
        align: 'center', font: F.display, size: Math.min(W, H) * 0.044, weight: '700', color: p.secondary,
      }),
      ...signatureRow(c, H * 0.72, { widthRatio: 0.3, size: Math.min(W, H) * 0.03 }),
      QR(c, 'QR Verifikasi', W * 0.5 - Math.min(W, H) * 0.05, H * 0.85, Math.min(W, H) * 0.1, Math.min(W, H) * 0.11, '{{kode}}', p.primary),
      T(c, 'Tanggal', W * 0.55, H * 0.88, W * 0.3, H * 0.025, '{{tanggal}}', {
        font: F.mono, size: Math.min(W, H) * 0.026, color: p.muted,
      }),
    ];
  },
};

/* ── 15. Royal Ribbon diagonal (gaya pngtree / Adobe) ─────────── */
const royalRibbon: CertArchetype = {
  id: 'royal-ribbon',
  name: 'Pita Royal Emas',
  art: 'royal-ribbon',
  seal: 'rosette-ribbon',
  build: (c) => {
    const { W, H, p, th } = c;
    const min = Math.min(W, H);
    const seal = min * 0.19;
    return [
      bg(c, 'royal-ribbon'),
      sealArt(c, 'rosette-ribbon', seal, W * 0.81 - seal / 2, H * 0.08),
      T(c, 'Instansi', W * 0.22, H * 0.115, W * 0.54, H * 0.03, th.org, {
        align: 'center', font: F.grotesk, size: min * 0.036, color: p.secondary, ls: 220, weight: '700',
      }),
      T(c, 'Judul', W * 0.14, H * 0.175, W * 0.68, H * 0.11, th.title, {
        align: 'center', font: F.cinzel, size: min * 0.1, color: p.primary, weight: '700', lh: 1.12,
      }),
      T(c, 'Kicker', W * 0.22, H * 0.295, W * 0.54, H * 0.026, '• ' + th.kicker + ' •', {
        align: 'center', font: F.grotesk, size: min * 0.031, color: p.accentDeep, ls: 280, weight: '700',
      }),
      T(c, 'Label Nama', W * 0.25, H * 0.355, W * 0.5, H * 0.024, 'Diberikan dengan bangga kepada', {
        align: 'center', font: F.serif, size: min * 0.036, style: 'italic', color: p.muted,
      }),
      T(c, 'Nama Penerima', W * 0.1, H * 0.39, W * 0.8, H * 0.11, '{{nama}}', {
        align: 'center', font: F.script, size: min * 0.195, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: min * 0.085, lh: 1.05,
      }),
      LN(c, 'Garis Nama', W * 0.28, H * 0.518, W * 0.44, p.accent, 0.9),
      T(c, 'Keterangan', W * 0.16, H * 0.545, W * 0.68, H * 0.075, th.desc, {
        align: 'center', font: F.sans, size: min * 0.039, color: p.ink, lh: 1.55,
      }),
      T(c, 'Nama Kegiatan', W * 0.14, H * 0.625, W * 0.72, H * 0.045, th.event, {
        align: 'center', font: F.display, size: min * 0.052, weight: '700', color: p.secondary,
      }),
      ...signatureRow(c, H * 0.725, { widthRatio: 0.22, count: 2, size: min * 0.032 }),
      QR(c, 'QR Verifikasi', W * 0.455, H * 0.725, min * 0.11, min * 0.13, '{{kode}}', p.primary),
      ...metaRow(c, H * 0.915, { size: min * 0.029 }),
    ];
  },
};

/* ── 16. Gelombang Modern (gaya Adobe Express) ────────────────── */
const waveModern: CertArchetype = {
  id: 'wave-modern',
  name: 'Gelombang Modern',
  art: 'wave-modern',
  seal: 'starburst',
  build: (c) => {
    const { W, H, p, th } = c;
    const min = Math.min(W, H);
    const seal = min * 0.145;
    return [
      bg(c, 'wave-modern'),
      T(c, 'Instansi', W * 0.08, H * 0.055, W * 0.7, H * 0.035, th.org, {
        font: F.grotesk, size: min * 0.036, color: '#FFFFFF', ls: 220, weight: '700',
      }),
      T(c, 'Kicker', W * 0.08, H * 0.255, W * 0.6, H * 0.026, th.kicker, {
        font: F.grotesk, size: min * 0.031, color: p.accentDeep, ls: 300, weight: '700',
      }),
      T(c, 'Judul', W * 0.08, H * 0.29, W * 0.84, H * 0.1, th.title, {
        font: F.display, size: min * 0.105, weight: '700', color: p.primary, lh: 1.08,
      }),
      T(c, 'Nama Penerima', W * 0.08, H * 0.415, W * 0.78, H * 0.1, '{{nama}}', {
        font: F.display, size: min * 0.115, style: 'italic', weight: '700', color: p.secondary, variableKey: 'nama', autoShrink: true, minSize: min * 0.06,
      }),
      LN(c, 'Garis Aksen', W * 0.08, H * 0.535, W * 0.22, p.accent, 1.2),
      T(c, 'Keterangan', W * 0.08, H * 0.56, W * 0.66, H * 0.08, th.desc, {
        font: F.sans, size: min * 0.038, color: p.ink, lh: 1.55,
      }),
      T(c, 'Nama Kegiatan', W * 0.08, H * 0.64, W * 0.66, H * 0.045, th.event, {
        font: F.grotesk, size: min * 0.044, weight: '700', color: p.primary,
      }),
      sealArt(c, 'starburst', seal, W * 0.85 - seal / 2, H * 0.56),
      ...signatureRow(c, H * 0.715, { widthRatio: 0.22, count: 2, size: min * 0.031 }),
      T(c, 'Tanggal', W * 0.08, H * 0.915, W * 0.5, H * 0.035, '{{tanggal}}  ·  No. {{kode}}', {
        font: F.mono, size: min * 0.028, color: '#FFFFFF', ls: 80,
      }),
    ];
  },
};

/* ── 17. Lengkungan Emas (Golden Arch) ────────────────────────── */
const goldenArch: CertArchetype = {
  id: 'golden-arch',
  name: 'Lengkungan Emas',
  art: 'golden-arch',
  seal: 'rosette-ribbon',
  build: (c) => {
    const { W, H, p, th } = c;
    const min = Math.min(W, H);
    const seal = min * 0.16;
    return [
      bg(c, 'golden-arch'),
      T(c, 'Instansi', W * 0.2, H * 0.145, W * 0.6, H * 0.03, th.org, {
        align: 'center', font: F.cinzel, size: min * 0.036, color: p.secondary, ls: 240, weight: '700',
      }),
      T(c, 'Judul', W * 0.14, H * 0.195, W * 0.72, H * 0.1, th.title, {
        align: 'center', font: F.cinzel, size: min * 0.095, color: p.primary, weight: '700', lh: 1.12,
      }),
      T(c, 'Kicker', W * 0.22, H * 0.3, W * 0.56, H * 0.025, th.kicker, {
        align: 'center', font: F.grotesk, size: min * 0.029, color: p.accentDeep, ls: 300, weight: '700',
      }),
      T(c, 'Nama Penerima', W * 0.12, H * 0.355, W * 0.76, H * 0.11, '{{nama}}', {
        align: 'center', font: F.script, size: min * 0.185, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: min * 0.08, lh: 1.05,
      }),
      LN(c, 'Garis', W * 0.34, H * 0.482, W * 0.32, p.accent, 0.8),
      T(c, 'Keterangan', W * 0.19, H * 0.505, W * 0.62, H * 0.075, th.desc, {
        align: 'center', font: F.serif, size: min * 0.039, color: p.ink, lh: 1.55,
      }),
      T(c, 'Nama Kegiatan', W * 0.16, H * 0.585, W * 0.68, H * 0.048, th.event, {
        align: 'center', font: F.display, size: min * 0.05, weight: '700', color: p.secondary,
      }),
      sealArt(c, 'rosette-ribbon', seal, W * 0.5 - seal / 2, H * 0.645),
      ...signatureRow(c, H * 0.71, { widthRatio: 0.2, count: 2, size: min * 0.03 }),
      ...metaRow(c, H * 0.885, { size: min * 0.027 }),
    ];
  },
};

/* ── 18. Tech Chevron Modern ──────────────────────────────────── */
const techChevron: CertArchetype = {
  id: 'tech-chevron',
  name: 'Tech Chevron',
  art: 'tech-chevron',
  seal: 'badge',
  build: (c) => {
    const { W, H, p, th } = c;
    const min = Math.min(W, H);
    const x = W * 0.26;
    const cw = W * 0.65;
    return [
      bg(c, 'tech-chevron'),
      T(c, 'Kicker', x, H * 0.11, cw * 0.7, H * 0.026, th.kicker, {
        font: F.mono, size: min * 0.03, color: p.accentDeep, ls: 220, weight: '700',
      }),
      T(c, 'Judul', x, H * 0.155, cw, H * 0.14, th.title.toUpperCase(), {
        font: F.condensed, size: min * 0.135, weight: '700', color: p.primary, lh: 1.0,
      }),
      T(c, 'Instansi', x, H * 0.305, cw * 0.75, H * 0.03, th.org, {
        font: F.grotesk, size: min * 0.032, color: p.secondary, ls: 180, weight: '600',
      }),
      R(c, 'Bar Aksen', x, H * 0.355, W * 0.14, min * 0.012, p.accent),
      T(c, 'Nama Penerima', x, H * 0.395, cw, H * 0.095, '{{nama}}', {
        font: F.grotesk, size: min * 0.11, weight: '700', color: p.ink, variableKey: 'nama', autoShrink: true, minSize: min * 0.055,
      }),
      T(c, 'Keterangan', x, H * 0.505, cw * 0.85, H * 0.08, th.desc, {
        font: F.sans, size: min * 0.038, color: p.muted, lh: 1.55,
      }),
      T(c, 'Nama Kegiatan', x, H * 0.59, cw * 0.85, H * 0.048, th.event, {
        font: F.grotesk, size: min * 0.045, weight: '700', color: p.primary,
      }),
      ...signatureRow(c, H * 0.71, { widthRatio: 0.21, count: 2, size: min * 0.031 }),
      QR(c, 'QR Verifikasi', W * 0.84, H * 0.73, min * 0.11, min * 0.13, '{{kode}}', p.primary),
      T(c, 'Meta', x, H * 0.895, cw * 0.75, H * 0.03, '{{tanggal}}  |  ID: {{kode}}', {
        font: F.mono, size: min * 0.028, color: p.muted,
      }),
    ];
  },
};

/* ── 19. Ribbon Sash Diagonal ─────────────────────────────────── */
const ribbonSash: CertArchetype = {
  id: 'ribbon-sash',
  name: 'Selempang Diagonal',
  art: 'ribbon-sash',
  seal: 'laurel',
  build: (c) => {
    const { W, H, p, th } = c;
    const min = Math.min(W, H);
    const seal = min * 0.15;
    return [
      bg(c, 'ribbon-sash'),
      T(c, 'Instansi', W * 0.1, H * 0.11, W * 0.56, H * 0.03, th.org, {
        font: F.grotesk, size: min * 0.034, color: p.secondary, ls: 200, weight: '700',
      }),
      T(c, 'Judul', W * 0.1, H * 0.16, W * 0.65, H * 0.11, th.title, {
        font: F.display, size: min * 0.105, weight: '700', color: p.primary, lh: 1.08,
      }),
      T(c, 'Kicker', W * 0.1, H * 0.28, W * 0.55, H * 0.026, th.kicker, {
        font: F.grotesk, size: min * 0.029, color: p.accentDeep, ls: 260, weight: '700',
      }),
      T(c, 'Nama Penerima', W * 0.1, H * 0.35, W * 0.78, H * 0.105, '{{nama}}', {
        align: 'center', font: F.script, size: min * 0.19, color: p.primary, variableKey: 'nama', autoShrink: true, minSize: min * 0.08, lh: 1.05,
      }),
      T(c, 'Keterangan', W * 0.18, H * 0.56, W * 0.64, H * 0.075, th.desc, {
        align: 'center', font: F.serif, size: min * 0.04, color: p.ink, lh: 1.55,
      }),
      T(c, 'Nama Kegiatan', W * 0.16, H * 0.635, W * 0.68, H * 0.045, th.event, {
        align: 'center', font: F.cinzel, size: min * 0.05, weight: '700', color: p.secondary,
      }),
      sealArt(c, 'laurel', seal, W * 0.8 - seal / 2, H * 0.67),
      ...signatureRow(c, H * 0.72, { widthRatio: 0.22, count: 2, size: min * 0.031 }),
      ...metaRow(c, H * 0.915, { size: min * 0.028 }),
    ];
  },
};

export const CERT_ARCHETYPES: CertArchetype[] = [
  royalRibbon,
  waveModern,
  deco,
  floralFrameStub(),
  techChevron,
  islamic,
  goldenArch,
  watercolor,
  ribbonSash,
  bauhaus,
  ornate,
  split,
  luxe,
  minimal,
  mesh,
  vintage,
  academic,
  swiss,
  botanical,
];

function floralFrameStub(): CertArchetype {
  return portrait;
}
