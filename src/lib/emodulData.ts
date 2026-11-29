import type {
  EModulAnswers,
  EModulFieldKey,
  EModulPageId,
  EModulPageMeta,
  ExperimentMetrics,
  QuizAnswerMap,
  QuizQuestion,
  StudentIdentity,
} from '../types/emodul';

export const ATTACHED_HTML_URL =
  `${import.meta.env.BASE_URL}assets/aistudio/E-Modul_Laju_Reaksi_PjBL_STEM_Scaffolding_Icons_0b5326c3.html`;

export const EMODUL_PAGES: EModulPageMeta[] = [
  { id: 'awal', title: 'Beranda & petunjuk', eyebrow: 'Mulai belajar' },
  { id: 'tujuan', title: 'Tujuan & peta belajar', eyebrow: 'Orientasi' },
  { id: 'materi', title: 'Materi inti laju reaksi', eyebrow: 'Bekal konsep' },
  { id: 'proyek', title: 'Tantangan proyek', eyebrow: 'Tantangan autentik' },
  { id: 'fase1', title: 'PjBL 1 · Pertanyaan', eyebrow: 'PjBL tahap 1 / Science' },
  { id: 'fase2', title: 'PjBL 2 · Rancangan', eyebrow: 'PjBL tahap 2 / Engineering' },
  { id: 'fase3', title: 'PjBL 3 · Jadwal', eyebrow: 'PjBL tahap 3 / Technology' },
  { id: 'fase4', title: 'PjBL 4 · Eksperimen', eyebrow: 'PjBL tahap 4 / STEM terpadu' },
  { id: 'fase5', title: 'PjBL 5 · Uji hasil', eyebrow: 'PjBL tahap 5 / Science + Mathematics' },
  { id: 'fase6', title: 'PjBL 6 · Refleksi', eyebrow: 'PjBL tahap 6 / STEM terpadu' },
  { id: 'evaluasi', title: 'Latihan formatif', eyebrow: 'Asesmen pembelajaran' },
  { id: 'penutup', title: 'Glosarium & referensi', eyebrow: 'Penutup' },
  { id: 'simulasi', title: 'Simulasi', eyebrow: 'Laboratorium virtual' },
  { id: 'vidio', title: 'Vidio', eyebrow: 'Media pembelajaran' },
];

export const EMPTY_ANSWERS: EModulAnswers = {
  concept: '',
  f1a: '',
  f1b: '',
  f1c: '',
  f2factor: '',
  f2a: '',
  f2b: '',
  f2c: '',
  f3a: '',
  f3b: '',
  a1: '',
  a2: '',
  a3: '',
  b1: '',
  b2: '',
  b3: '',
  f4a: '',
  f4b: '',
  f5a: '',
  f5b: '',
  f5c: '',
  f5d: '',
  f6a: '',
  f6b: '',
  f6c: '',
  f6d: '',
  f6e: '',
  e1: '',
  e2: '',
  e3: '',
};

export const EMODUL_FIELD_LABELS: Record<EModulFieldKey, string> = {
  concept: 'Penjelasan teori tumbukan (serbuk vs bongkahan)',
  f1a: 'PjBL 1.1 · Dekomposisi masalah',
  f1b: 'PjBL 1.2 · Rumusan pertanyaan proyek terukur',
  f1c: 'PjBL 1.3 · Hipotesis dan alasan ilmiah',
  f2factor: 'PjBL 2 · Faktor yang diuji',
  f2a: 'PjBL 2 · Variabel bebas, terikat, dan kontrol',
  f2b: 'PjBL 2 · Alat, bahan, keselamatan, dan uji adil',
  f2c: 'PjBL 2 · Kriteria keberhasilan demonstrasi',
  f3a: 'PjBL 3 · Langkah prosedur bernomor',
  f3b: 'PjBL 3 · Jadwal, pembagian peran, dan perangkat digital',
  a1: 'PjBL 4 · Kondisi A Ulangan 1 (s)',
  a2: 'PjBL 4 · Kondisi A Ulangan 2 (s)',
  a3: 'PjBL 4 · Kondisi A Ulangan 3 (s)',
  b1: 'PjBL 4 · Kondisi B Ulangan 1 (s)',
  b2: 'PjBL 4 · Kondisi B Ulangan 2 (s)',
  b3: 'PjBL 4 · Kondisi B Ulangan 3 (s)',
  f4a: 'PjBL 4 · Pola yang terlihat dari data',
  f4b: 'PjBL 4 · Catatan kendala, data menyimpang, revisi',
  f5a: 'PjBL 5 · Klaim utama kelompok beserta bukti numerik',
  f5b: 'PjBL 5 · Dukungan dan keterbatasan data',
  f5c: 'PjBL 5 · Target waktu demonstrasi & perkiraan',
  f5d: 'PjBL 5 · Ringkasan panduan demonstrasi akhir',
  f6a: 'PjBL 6 · Bagian prosedur yang paling perlu diperbaiki',
  f6b: 'PjBL 6 · Bantuan yang digunakan & kemandirian',
  f6c: 'PjBL 6 · Keterpaduan S, T, E, dan M',
  f6d: 'PjBL 6 · Keputusan baru berbasis data jika diulang',
  f6e: 'PjBL 6 · Tantangan mandiri (uji faktor lain)',
  e1: 'Evaluasi · Uraian 1 (A=80 s vs B=50 s)',
  e2: 'Evaluasi · Uraian 2 (uji pengaruh suhu terkontrol)',
  e3: 'Evaluasi · Uraian 3 (algoritma cek data tak konsisten)',
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    q: 'Suhu air dinaikkan sementara faktor lain dijaga sama. Prediksi yang paling sesuai teori tumbukan adalah...',
    a: [
      'Tumbukan efektif cenderung bertambah',
      'Semua partikel berhenti bergerak',
      'Katalis selalu terbentuk',
      'Massa tablet bertambah',
    ],
    c: 0,
    why: 'Suhu lebih tinggi umumnya meningkatkan fraksi tumbukan dengan energi cukup.',
  },
  {
    q: 'Dalam pengujian pengaruh luas permukaan tablet, yang harus dijaga sama adalah...',
    a: [
      'Ukuran partikel',
      'Massa tablet dan volume air',
      'Luas permukaan',
      'Bentuk serbuk',
    ],
    c: 1,
    why: 'Massa dan volume perlu dikendalikan agar perubahan luas permukaan dapat ditelaah.',
  },
  {
    q: 'Kelompok mengubah suhu sekaligus massa tablet. Kelemahan rancangan ini adalah...',
    a: [
      'Terlalu banyak pengulangan',
      'Tidak ada pengukuran',
      'Sulit mengisolasi pengaruh suhu',
      'Tidak memerlukan tabel',
    ],
    c: 2,
    why: 'Perubahan dua variabel bebas sekaligus mengganggu penarikan kesimpulan sebab-akibat.',
  },
  {
    q: 'Rata-rata waktu A lebih singkat daripada B dengan titik akhir sama. Pernyataan yang paling tepat adalah...',
    a: [
      'Laju absolut pasti 2 mol/L/s',
      'A mencapai titik akhir lebih cepat',
      'Semua hasil pasti tanpa galat',
      'Katalis pasti digunakan',
    ],
    c: 1,
    why: 'Data waktu mendukung perbandingan kecepatan mencapai titik akhir, bukan langsung laju absolut.',
  },
  {
    q: 'Langkah berpikir komputasional ketika siswa menyaring informasi yang tidak relevan disebut...',
    a: ['Dekomposisi', 'Abstraksi', 'Katalisis', 'Stoikiometri'],
    c: 1,
    why: 'Abstraksi memusatkan perhatian pada informasi esensial.',
  },
];

export function calculateExperimentMetrics(answers: EModulAnswers): ExperimentMetrics {
  const extract = (keys: Array<'a1' | 'a2' | 'a3' | 'b1' | 'b2' | 'b3'>) =>
    keys
      .map((k) => {
        const raw = answers[k]?.trim() ?? '';
        if (!raw) return NaN;
        return Number(raw);
      })
      .filter((n) => Number.isFinite(n) && n > 0);

  const aVals = extract(['a1', 'a2', 'a3']);
  const bVals = extract(['b1', 'b2', 'b3']);
  const avg = (arr: number[]) =>
    arr.length > 0 ? arr.reduce((sum, v) => sum + v, 0) / arr.length : null;

  const avgA = avg(aVals);
  const avgB = avg(bVals);

  return {
    aVals,
    bVals,
    avgA,
    avgB,
    invA: avgA !== null && avgA > 0 ? 1 / avgA : null,
    invB: avgB !== null && avgB > 0 ? 1 / avgB : null,
  };
}

export async function fetchOriginalEModulHtml(): Promise<string> {
  const res = await fetch(ATTACHED_HTML_URL);
  if (!res.ok) {
    throw new Error('Gagal memuat berkas HTML e-modul lampiran.');
  }
  return res.text();
}

export function extractStageIconsFromHtml(html: string): string[] {
  const marker = 'stageIcons=[';
  const start = html.indexOf(marker);
  if (start === -1) return [];
  const end = html.indexOf('];', start);
  if (end === -1) return [];
  const arrayLiteral = html.slice(start + 'stageIcons='.length, end + 1);
  try {
    const parsed = JSON.parse(arrayLiteral.replace(/'/g, '"'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    const matches = arrayLiteral.match(/data:image\/[^'"]+/g);
    return matches ?? [];
  }
}

export function countCompletedFields(answers: EModulAnswers): number {
  return (Object.keys(EMPTY_ANSWERS) as EModulFieldKey[]).filter(
    (k) => answers[k].trim().length > 0,
  ).length;
}

export function loadSavedEModulState(): {
  identity: StudentIdentity;
  answers: EModulAnswers;
  seen: Set<EModulPageId>;
  quizAnswers: QuizAnswerMap;
} {
  const answers: EModulAnswers = { ...EMPTY_ANSWERS };
  (Object.keys(EMPTY_ANSWERS) as EModulFieldKey[]).forEach((key) => {
    const stored = localStorage.getItem(`lr_${key}`);
    if (stored !== null) {
      answers[key] = stored;
    }
  });

  let seen = new Set<EModulPageId>(['awal']);
  try {
    const rawSeen = localStorage.getItem('lr_seen');
    if (rawSeen) {
      const arr = JSON.parse(rawSeen) as EModulPageId[];
      if (Array.isArray(arr) && arr.length > 0) {
        seen = new Set(arr);
      }
    }
  } catch {
    // fallback default
  }

  let identity: StudentIdentity = { nama: '', kelas: '', kelompok: '', nis: '' };
  try {
    const rawId = localStorage.getItem('lr_identity');
    if (rawId) {
      identity = { ...identity, ...(JSON.parse(rawId) as Partial<StudentIdentity>) };
    }
  } catch {
    // ignore
  }

  let quizAnswers: QuizAnswerMap = {};
  try {
    const rawQuiz = localStorage.getItem('lr_quiz');
    if (rawQuiz) {
      quizAnswers = JSON.parse(rawQuiz) as QuizAnswerMap;
    }
  } catch {
    // ignore
  }

  return { identity, answers, seen, quizAnswers };
}

export function exportWorkText(
  identity: StudentIdentity,
  answers: EModulAnswers,
  quizAnswers: QuizAnswerMap,
): void {
  let quizScore = 0;
  QUIZ_QUESTIONS.forEach((q, idx) => {
    if (quizAnswers[idx] === q.c) quizScore += 1;
  });

  const metrics = calculateExperimentMetrics(answers);

  const lines: string[] = [
    'E-MODUL LAJU REAKSI — JAWABAN PESERTA DIDIK',
    'Prototipe Suharni 2026 (Integrasi Google Sheets & Apps Script)',
    `Tanggal ekspor: ${new Date().toLocaleString('id-ID')}`,
    '',
    '=== IDENTITAS PESERTA DIDIK ===',
    `Nama Lengkap : ${identity.nama || '(belum diisi)'}`,
    `Kelas        : ${identity.kelas || '(belum diisi)'}`,
    `Kelompok     : ${identity.kelompok || '(belum diisi)'}`,
    `NIS          : ${identity.nis || '(belum diisi)'}`,
    `Skor Latihan : ${quizScore}/${QUIZ_QUESTIONS.length}`,
    '',
    '=== JAWABAN LEMBAR KERJA ===',
  ];

  (Object.keys(EMODUL_FIELD_LABELS) as EModulFieldKey[]).forEach((key) => {
    lines.push(`${EMODUL_FIELD_LABELS[key]}\n${answers[key] || '(belum diisi)'}\n`);
  });

  lines.push('=== RINGKASAN PERHITUNGAN EKSPERIMEN ===');
  lines.push(`Rata-rata Kondisi A: ${metrics.avgA !== null ? `${metrics.avgA.toFixed(2)} s (1/t = ${metrics.invA?.toFixed(4)} s⁻¹)` : '—'}`);
  lines.push(`Rata-rata Kondisi B: ${metrics.avgB !== null ? `${metrics.avgB.toFixed(2)} s (1/t = ${metrics.invB?.toFixed(4)} s⁻¹)` : '—'}`);

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Jawaban_E-Modul_Laju_Reaksi_${(identity.nama || 'Siswa').replace(/\s+/g, '_')}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
