import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  FlaskConical,
  Printer,
  Video,
} from 'lucide-react';
import type {
  EModulAnswers,
  EModulFieldKey,
  EModulPageId,
  ExperimentMetrics,
  QuizAnswerMap,
} from '../types/emodul';
import {
  EMODUL_PAGES,
  QUIZ_QUESTIONS,
  countCompletedFields,
} from '../lib/emodulData';
import { ReactionSimulation } from './ReactionSimulation';

interface EModulWorkspaceProps {
  activePage: EModulPageId;
  onSelectPage: (id: EModulPageId) => void;
  seenPages: Set<EModulPageId>;
  stageIcons: string[];
  answers: EModulAnswers;
  onChangeAnswer: (field: EModulFieldKey, value: string) => void;
  quizAnswers: QuizAnswerMap;
  onChangeQuizAnswer: (qIndex: number, optionIndex: number) => void;
  metrics: ExperimentMetrics;
  onExportTxt: () => void;
}

export const EModulWorkspace: React.FC<EModulWorkspaceProps> = ({
  activePage,
  onSelectPage,
  seenPages,
  stageIcons,
  answers,
  onChangeAnswer,
  quizAnswers,
  onChangeQuizAnswer,
  metrics,
  onExportTxt,
}) => {
  const [showChart, setShowChart] = useState(false);
  const [quizChecked, setQuizChecked] = useState(false);

  const completedFieldCount = useMemo(() => countCompletedFields(answers), [answers]);
  const visitedPercent = Math.round((seenPages.size / EMODUL_PAGES.length) * 100);

  const quizResult = useMemo(() => {
    let score = 0;
    const notes = QUIZ_QUESTIONS.map((item, idx) => {
      const chosen = quizAnswers[idx];
      const correct = chosen === item.c;
      if (correct) score += 1;
      return {
        idx: idx + 1,
        correct,
        why: item.why,
      };
    });
    return { score, total: QUIZ_QUESTIONS.length, notes };
  }, [quizAnswers]);

  const currentIdx = EMODUL_PAGES.findIndex((p) => p.id === activePage);
  const prevPage = currentIdx > 0 ? EMODUL_PAGES[currentIdx - 1] : null;
  const nextPage = currentIdx < EMODUL_PAGES.length - 1 ? EMODUL_PAGES[currentIdx + 1] : null;

  return (
    <div className="space-y-5">
      {/* Module Hero Header Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#132d50] via-[#104963] to-[#087f77] px-6 py-7 text-white shadow-sm sm:px-8">
        <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#bce9e4]">
          Prototipe e-modul interaktif · Fase F / Kelas XI
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
          LAJU REAKSI — Kimia dalam Proyek Nyata
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#e6f4f6] sm:text-base">
          Project-Based Learning (PjBL) terintegrasi STEM dengan scaffolding untuk mengembangkan literasi kimia dan kemampuan berpikir komputasional.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#d4f0ed]">
          <span>Science · Technology · Engineering · Mathematics</span>
          <span className="text-[#88cbc4]">|</span>
          <span>Pengembang: Suharni · Magister Pendidikan Kimia, UNY · 2026</span>
        </div>
      </section>

      {/* Main 2-Zone Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
        {/* Left Navigation Sidebar */}
        <aside className="no-print space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-xl border border-[#d9e4ec] bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#132d4e]">Jelajahi e-modul</h2>
              <span className="font-mono text-xs font-medium tabular-nums text-[#087f77]">
                {seenPages.size}/{EMODUL_PAGES.length}
              </span>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e3edf2]">
              <div
                className="h-full bg-[#087f77] transition-all duration-300"
                style={{ width: `${visitedPercent}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-[#52657a]">
              {seenPages.size} dari {EMODUL_PAGES.length} bagian dikunjungi · {completedFieldCount}/30 isian terisi
            </p>

            <nav className="mt-3 grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-1" aria-label="Navigasi E-Modul">
              {EMODUL_PAGES.map((page, idx) => {
                const isActive = page.id === activePage;
                const isSeen = seenPages.has(page.id);
                const iconIndexMap: Partial<Record<EModulPageId, number>> = {
                  awal: 0,
                  tujuan: 1,
                  materi: 2,
                  proyek: 3,
                  fase1: 4,
                  fase2: 5,
                  fase3: 6,
                  fase4: 7,
                  fase5: 8,
                  fase6: 9,
                  evaluasi: 10,
                  penutup: 11,
                };
                const origIdx = iconIndexMap[page.id];
                const iconUrl = origIdx !== undefined ? stageIcons[origIdx] : undefined;
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => onSelectPage(page.id)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors ${
                      isActive
                        ? 'bg-[#dff3f1] font-bold text-[#075f59]'
                        : 'text-[#203249] hover:bg-[#eff6f8] hover:text-[#075f59]'
                    }`}
                  >
                    {iconUrl ? (
                      <img
                        src={iconUrl}
                        alt=""
                        className="h-7 w-7 shrink-0 rounded-md border border-[#e3eef5] bg-[#f8fbfd] object-contain p-0.5"
                      />
                    ) : page.id === 'simulasi' ? (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#e3eef5] bg-[#f8fbfd] text-[#087f77]">
                        <FlaskConical className="h-4 w-4" />
                      </span>
                    ) : page.id === 'vidio' ? (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#e3eef5] bg-[#f8fbfd] text-[#087f77]">
                        <Video className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#e3eef5] bg-[#f8fbfd] font-mono text-xs font-semibold text-[#087f77]">
                        {idx + 1}
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate">
                      {idx + 1}. {page.title}
                    </span>
                    {isSeen && !isActive && (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#087f77]/70" />
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 space-y-2 border-t border-[#e6eef3] pt-3.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#d0dde7] bg-[#f4f8fb] px-3 py-2 text-xs font-semibold text-[#164263] hover:bg-[#e7f0f6]"
              >
                <Printer className="h-3.5 w-3.5" />
                Cetak / Simpan PDF
              </button>
              <button
                type="button"
                onClick={onExportTxt}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#d0dde7] bg-[#f4f8fb] px-3 py-2 text-xs font-semibold text-[#164263] hover:bg-[#e7f0f6]"
              >
                <Download className="h-3.5 w-3.5" />
                Ekspor jawaban (.txt)
              </button>
            </div>
          </div>
        </aside>

        {/* Right Interactive Content Stage */}
        <div className="min-w-0">
          <article className="rounded-2xl border border-[#d9e4ec] bg-white p-6 shadow-xs sm:p-9">
            {activePage === 'awal' && (
              <div className="space-y-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  Mulai belajar
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Selamat datang, peneliti muda!
                </h2>
                <p className="text-base leading-relaxed text-[#3e5871]">
                  Mengapa reaksi kimia ada yang berlangsung cepat dan ada yang lambat? Bagaimana merancang demonstrasi yang menghasilkan waktu reaksi sesuai target?
                </p>

                <div className="rounded-xl border border-[#bfe2df] bg-[#edf7f8] p-4 text-sm leading-relaxed text-[#1d3f4a]">
                  Di modul ini kamu akan mengamati fenomena, menyusun rancangan, mengumpulkan bukti, membaca pola data, dan memperbaiki solusi. Bantuan belajar tersedia bertahap; gunakan saat perlu dan coba kerjakan mandiri terlebih dahulu.
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#132d4e]">Petunjuk penggunaan</h3>
                  <ol className="mt-2.5 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#203249]">
                    <li>Pelajari materi inti sebelum memulai proyek.</li>
                    <li>Ikuti enam tahap PjBL secara berurutan bersama kelompok.</li>
                    <li>
                      Isi lembar kerja digital. Jawaban tersimpan <strong>di peramban/perangkat yang digunakan</strong>, bukan dikirim ke guru.
                    </li>
                    <li>Buka bantuan tingkat 1, 2, atau 3 hanya jika diperlukan; tingkat berikutnya memberi petunjuk lebih rinci.</li>
                    <li>Gunakan data hasil pengamatan sendiri; contoh data ditandai sebagai simulasi.</li>
                    <li>Kerjakan latihan dan refleksi, lalu ekspor jawaban untuk diserahkan kepada guru.</li>
                  </ol>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-[#ebd3a0] bg-[#fff9ed] p-4 text-sm text-[#4a3712]">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#c88a1e]" />
                  <div>
                    <strong>Keselamatan:</strong> Percobaan harus mendapat persetujuan guru. Gunakan bahan aman yang ditentukan guru, jangan mencampur bahan pembersih, jangan memanaskan wadah tertutup, dan jangan mengonsumsi larutan percobaan.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPage('tujuan')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#087f77] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#066963]"
                >
                  Lihat tujuan belajar
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {activePage === 'tujuan' && (
              <div className="space-y-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  Orientasi
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Tujuan dan peta belajar
                </h2>
                <p className="text-sm text-[#3e5871]">
                  Setelah pembelajaran, peserta didik diharapkan mampu:
                </p>
                <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#203249]">
                  <li>Menjelaskan pengertian laju reaksi dan teori tumbukan menggunakan representasi makroskopik, submikroskopik, dan simbolik.</li>
                  <li>Menganalisis pengaruh konsentrasi, suhu, luas permukaan, dan katalis terhadap laju reaksi.</li>
                  <li>Merancang penyelidikan dengan variabel terkontrol dan memperhatikan keselamatan.</li>
                  <li>Mengolah serta menafsirkan data untuk menyusun kesimpulan berbasis bukti.</li>
                  <li>Menguraikan masalah, mengenali pola, memilih informasi relevan, merancang langkah, dan mengevaluasi solusi.</li>
                  <li>Menyajikan produk berupa panduan demonstrasi laju reaksi yang didukung data.</li>
                </ol>

                <div>
                  <h3 className="text-lg font-bold text-[#132d4e]">Peta keterpaduan</h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#dbe6ee] bg-[#fafcfe] p-4">
                      <div className="font-bold text-[#087f77]">Literasi kimia</div>
                      <p className="mt-1.5 text-sm text-[#3e5871]">
                        Menjelaskan fenomena; merancang/mengevaluasi penyelidikan; menafsirkan data dan bukti.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dbe6ee] bg-[#fafcfe] p-4">
                      <div className="font-bold text-[#087f77]">Berpikir komputasional</div>
                      <p className="mt-1.5 text-sm text-[#3e5871]">
                        Dekomposisi; pengenalan pola; abstraksi; algoritma; evaluasi.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dbe6ee] bg-[#fafcfe] p-4">
                      <div className="font-bold text-[#087f77]">Produk proyek</div>
                      <p className="mt-1.5 text-sm text-[#3e5871]">
                        Panduan demonstrasi yang dapat diuji, disertai data, grafik, penjelasan, dan revisi.
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#52657a]">
                  Rangkaian tujuan ini merupakan operasionalisasi pembelajaran dalam prototipe; rumusan final perlu diselaraskan dengan alokasi waktu dan perangkat ajar sekolah.
                </p>
              </div>
            )}

            {activePage === 'materi' && (
              <div className="space-y-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  Bekal konsep
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Materi inti: laju reaksi
                </h2>

                <div>
                  <h3 className="text-lg font-bold text-[#132d4e]">1. Apa itu laju reaksi?</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#203249]">
                    Laju reaksi menyatakan perubahan konsentrasi pereaksi atau produk per satuan waktu. Untuk pereaksi A yang berkurang, laju rata-rata dapat dituliskan{' '}
                    <strong className="font-mono">v = −Δ[A]/Δt</strong>; untuk produk B yang bertambah,{' '}
                    <strong className="font-mono">v = Δ[B]/Δt</strong>, dengan memperhatikan koefisien stoikiometri bila diperlukan untuk laju reaksi yang sama.
                  </p>
                  <div className="mt-3 rounded-xl border border-[#bfe2df] bg-[#edf7f8] p-4 text-sm text-[#1d3f4a]">
                    <strong>Contoh:</strong> Konsentrasi A turun dari 0,80 M menjadi 0,50 M dalam 30 s. Laju rata-rata pengurangan A = −(0,50 − 0,80)/30 ={' '}
                    <strong className="font-mono tabular-nums">0,010 M s⁻¹</strong>.
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#132d4e]">2. Mengapa partikel harus bertumbukan?</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#203249]">
                    Menurut teori tumbukan, reaksi memerlukan tumbukan dengan energi cukup dan orientasi yang sesuai. Kenaikan suhu umumnya meningkatkan fraksi partikel yang memiliki energi memadai untuk bereaksi.
                  </p>
                  <div className="mt-3 overflow-hidden rounded-xl border border-[#dbe6ee] bg-[#f5fafc] p-2">
                    <svg
                      className="h-auto w-full"
                      viewBox="0 0 720 170"
                      role="img"
                      aria-label="Ilustrasi partikel bergerak dan bertumbukan"
                    >
                      <text x="18" y="26" fontSize="15" fontWeight="600" fill="#174264">
                        Ilustrasi konseptual: tumbukan partikel
                      </text>
                      <circle cx="125" cy="94" r="24" fill="#24a5aa" />
                      <circle cx="270" cy="94" r="24" fill="#f4ad56" />
                      <path d="M160 94 L226 94" stroke="#174264" strokeWidth="4" strokeDasharray="8 6" />
                      <path d="M215 85 L229 94 L215 103" fill="none" stroke="#174264" strokeWidth="4" />
                      <text x="365" y="86" fontSize="15" fontWeight="600" fill="#174264">
                        Energi + orientasi sesuai
                      </text>
                      <text x="365" y="112" fontSize="15" fontWeight="600" fill="#087f77">
                        → tumbukan efektif
                      </text>
                    </svg>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#132d4e]">3. Faktor yang memengaruhi laju</h3>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#dbe6ee] p-4">
                      <b className="text-[#087f77]">Konsentrasi</b>
                      <p className="mt-1 text-sm text-[#3e5871]">
                        Lebih banyak partikel per volume dapat meningkatkan frekuensi tumbukan.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dbe6ee] p-4">
                      <b className="text-[#087f77]">Suhu</b>
                      <p className="mt-1 text-sm text-[#3e5871]">
                        Memengaruhi distribusi energi kinetik partikel dan peluang tumbukan efektif.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dbe6ee] p-4">
                      <b className="text-[#087f77]">Luas permukaan</b>
                      <p className="mt-1 text-sm text-[#3e5871]">
                        Padatan yang lebih halus menyediakan lebih banyak area kontak untuk reaksi heterogen.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dbe6ee] p-4">
                      <b className="text-[#087f77]">Katalis</b>
                      <p className="mt-1 text-sm text-[#3e5871]">
                        Menyediakan jalur reaksi alternatif dengan energi aktivasi lebih rendah dan tidak habis secara keseluruhan.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#132d4e]">4. Tiga representasi kimia</h3>
                  <div className="mt-2.5 overflow-x-auto rounded-xl border border-[#dbe6ee]">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-[#eaf3f7] text-[#132d4e]">
                        <tr>
                          <th className="border-b border-[#dbe6ee] px-3.5 py-2.5 font-bold">Makroskopik</th>
                          <th className="border-b border-[#dbe6ee] px-3.5 py-2.5 font-bold">Submikroskopik</th>
                          <th className="border-b border-[#dbe6ee] px-3.5 py-2.5 font-bold">Simbolik/kuantitatif</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="px-3.5 py-2.5">Gelembung terbentuk; waktu reaksi terukur</td>
                          <td className="px-3.5 py-2.5">Partikel bertumbukan dan bereaksi</td>
                          <td className="px-3.5 py-2.5">Persamaan reaksi, tabel, grafik, dan perhitungan laju</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-xl border border-[#ebd3a0] bg-[#fff9ed] p-4 text-sm text-[#4a3712]">
                  Waktu hingga reaksi selesai <strong>bukan otomatis</strong> laju reaksi dalam satuan mol L⁻¹ s⁻¹. Jika jumlah pereaksi awal sama dan titik akhir pengamatan konsisten, kebalikan waktu (<span className="font-mono">1/t</span>) dapat digunakan sebagai <em>indikator perbandingan</em> kecepatan, dengan keterbatasan yang dijelaskan.
                </div>

                <FieldTextarea
                  id="concept"
                  label="Coba jelaskan: mengapa serbuk padatan tertentu bereaksi lebih cepat daripada bongkahan bahan yang sama?"
                  value={answers.concept}
                  onChange={(v) => onChangeAnswer('concept', v)}
                  placeholder="Tuliskan penjelasan menggunakan teori tumbukan..."
                />
              </div>
            )}

            {activePage === 'proyek' && (
              <div className="space-y-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  Tantangan autentik
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Proyek: demonstrasi reaksi sesuai target waktu
                </h2>
                <p className="text-base leading-relaxed text-[#3e5871]">
                  Tim kamu diminta merancang <strong>panduan demonstrasi</strong> yang menunjukkan pengaruh satu faktor terhadap kecepatan reaksi dan menghasilkan waktu pengamatan yang dapat diperkirakan.
                </p>
                <div className="rounded-xl border border-[#bfe2df] bg-[#edf7f8] p-4 text-sm leading-relaxed text-[#1d3f4a]">
                  Pilihan prototipe aman untuk diuji guru: tablet effervescent dalam air dengan variasi <strong>suhu air</strong> atau <strong>ukuran tablet</strong>. Gunakan satu faktor saja per rangkaian percobaan, jumlah air dan tablet sama, serta definisi titik akhir yang konsisten. Alternatif bahan dapat dipilih guru sesuai fasilitas.
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#132d4e]">Kriteria produk</h3>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-[#203249]">
                    <li>Pertanyaan ilmiah dan hipotesis yang dapat diuji.</li>
                    <li>Prosedur yang aman, terukur, dan dapat diulang.</li>
                    <li>Tabel data dari sedikitnya tiga pengulangan per kondisi bila memungkinkan.</li>
                    <li>Grafik perbandingan dan interpretasi berbasis teori tumbukan.</li>
                    <li>Prediksi waktu target beserta batas ketidakpastiannya.</li>
                    <li>Revisi prosedur setelah hasil diuji.</li>
                  </ol>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#dbe6ee] p-4">
                    <b className="text-[#087f77]">S — Science</b>
                    <p className="mt-1 text-sm text-[#3e5871]">Teori tumbukan dan variabel reaksi.</p>
                  </div>
                  <div className="rounded-xl border border-[#dbe6ee] p-4">
                    <b className="text-[#087f77]">T — Technology</b>
                    <p className="mt-1 text-sm text-[#3e5871]">Stopwatch dan spreadsheet/grafik digital.</p>
                  </div>
                  <div className="rounded-xl border border-[#dbe6ee] p-4">
                    <b className="text-[#087f77]">E — Engineering</b>
                    <p className="mt-1 text-sm text-[#3e5871]">Rancang, uji, evaluasi, revisi prosedur demonstrasi.</p>
                  </div>
                  <div className="rounded-xl border border-[#dbe6ee] p-4">
                    <b className="text-[#087f77]">M — Mathematics</b>
                    <p className="mt-1 text-sm text-[#3e5871]">Rata-rata, rentang, grafik, dan indikator 1/t.</p>
                  </div>
                </div>
              </div>
            )}

            {activePage === 'fase1' && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  PjBL tahap 1 / Science
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Menentukan pertanyaan mendasar
                </h2>
                <p className="text-sm leading-relaxed text-[#203249]">
                  Fenomena: dua tablet effervescent dengan massa sama dimasukkan ke air pada kondisi berbeda. Waktu munculnya gelembung hingga titik akhir dapat berbeda. Apa penyebab yang paling mungkin?
                </p>

                <FieldTextarea
                  id="f1a"
                  label="1. Uraikan masalah utama menjadi bagian-bagian yang dapat diteliti (dekomposisi)."
                  value={answers.f1a}
                  onChange={(v) => onChangeAnswer('f1a', v)}
                />
                <FieldTextarea
                  id="f1b"
                  label="2. Rumuskan satu pertanyaan proyek yang terukur."
                  value={answers.f1b}
                  onChange={(v) => onChangeAnswer('f1b', v)}
                />
                <FieldTextarea
                  id="f1c"
                  label="3. Buat hipotesis dan jelaskan alasan ilmiahnya."
                  value={answers.f1c}
                  onChange={(v) => onChangeAnswer('f1c', v)}
                />

                <ScaffoldingBox
                  heading="Scaffolding adaptif berdasarkan kebutuhanmu"
                  items={[
                    {
                      title: 'Bantuan 1 — pemantik ringan',
                      body: 'Apa yang berubah, apa yang diamati, dan apa yang harus dibuat tetap sama?',
                    },
                    {
                      title: 'Bantuan 2 — struktur',
                      body: 'Gunakan pola pertanyaan: “Bagaimana pengaruh [faktor yang diubah] terhadap [waktu mencapai titik akhir] jika [variabel kontrol] dibuat sama?”',
                    },
                    {
                      title: 'Bantuan 3 — contoh',
                      body: 'Contoh: “Bagaimana pengaruh suhu air terhadap waktu hingga gelembung berhenti tampak ketika massa tablet dan volume air dijaga sama?” Contoh ini harus disesuaikan dengan titik akhir yang dapat diamati konsisten.',
                    },
                  ]}
                />

                <div className="pt-2 text-xs font-semibold text-[#14577d]">
                  Literasi kimia: menjelaskan fenomena · CT: dekomposisi
                </div>
              </div>
            )}

            {activePage === 'fase2' && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  PjBL tahap 2 / Engineering
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Merancang proyek dan penyelidikan
                </h2>
                <p className="text-sm text-[#203249]">
                  Pilih satu faktor untuk diuji. Pastikan rancangan dapat menjawab pertanyaan dan memisahkan pengaruh faktor lain.
                </p>

                <div>
                  <label htmlFor="f2factor" className="block text-sm font-bold text-[#132d4e]">
                    Faktor yang diuji
                  </label>
                  <select
                    id="f2factor"
                    value={answers.f2factor}
                    onChange={(e) => onChangeAnswer('f2factor', e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#b8cbd8] bg-white px-3 py-2.5 text-sm text-[#16293d] focus:border-[#087f77] focus:outline-none"
                  >
                    <option value="">Pilih...</option>
                    <option value="Suhu air">Suhu air</option>
                    <option value="Luas permukaan tablet">Luas permukaan tablet</option>
                    <option value="Faktor lain yang disetujui guru">Faktor lain yang disetujui guru</option>
                  </select>
                </div>

                <FieldTextarea
                  id="f2a"
                  label="Variabel bebas, terikat, dan kontrol"
                  value={answers.f2a}
                  onChange={(v) => onChangeAnswer('f2a', v)}
                  placeholder="Bebas: ...; Terikat: ...; Kontrol: ..."
                />
                <FieldTextarea
                  id="f2b"
                  label="Alat, bahan, keselamatan, dan cara memastikan uji adil"
                  value={answers.f2b}
                  onChange={(v) => onChangeAnswer('f2b', v)}
                />
                <FieldTextarea
                  id="f2c"
                  label="Kriteria keberhasilan demonstrasi"
                  value={answers.f2c}
                  onChange={(v) => onChangeAnswer('f2c', v)}
                />

                <ScaffoldingBox
                  items={[
                    {
                      title: 'Bantuan 1 — cek rancangan',
                      body: 'Apakah setiap kondisi hanya berbeda pada satu faktor? Apakah semua percobaan menggunakan titik akhir yang sama?',
                    },
                    {
                      title: 'Bantuan 2 — kerangka variabel',
                      body: 'Untuk variasi suhu: suhu air = bebas; waktu reaksi yang didefinisikan = terikat; volume air, jenis/massa tablet, wadah, cara pengadukan = kontrol.',
                    },
                    {
                      title: 'Bantuan 3 — daftar periksa',
                      body: '☐ Guru menyetujui bahan ☐ Variabel terdefinisi ☐ Pengulangan direncanakan ☐ Waktu dicatat ☐ Wadah tidak ditutup rapat ☐ Limbah ditangani sesuai arahan guru.',
                    },
                  ]}
                />

                <div className="pt-2 text-xs font-semibold text-[#14577d]">
                  Literasi kimia: merancang penyelidikan · CT: abstraksi
                </div>
              </div>
            )}

            {activePage === 'fase3' && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  PjBL tahap 3 / Technology
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Menyusun jadwal dan algoritma kerja
                </h2>
                <p className="text-sm text-[#203249]">
                  Rencanakan urutan kegiatan, pembagian peran, serta perangkat digital yang akan dipakai.
                </p>

                <FieldTextarea
                  id="f3a"
                  label="Langkah prosedur bernomor yang dapat diulang orang lain"
                  value={answers.f3a}
                  onChange={(v) => onChangeAnswer('f3a', v)}
                  rows={6}
                  placeholder={'1. Siapkan...\n2. Ukur...\n3. Mulai stopwatch saat...\n4. Hentikan saat...'}
                />
                <FieldTextarea
                  id="f3b"
                  label="Jadwal, pembagian peran, dan perangkat digital"
                  value={answers.f3b}
                  onChange={(v) => onChangeAnswer('f3b', v)}
                />

                <ScaffoldingBox
                  items={[
                    {
                      title: 'Bantuan 1 — uji algoritma',
                      body: 'Apakah teman kelompok lain dapat mengikuti prosedurmu tanpa bertanya?',
                    },
                    {
                      title: 'Bantuan 2 — urutan umum',
                      body: 'Persiapan → pengukuran kondisi awal → pelaksanaan → pencatatan waktu → pengulangan → pemeriksaan data.',
                    },
                    {
                      title: 'Bantuan 3 — titik kritis',
                      body: 'Tentukan secara operasional kapan stopwatch dimulai dan dihentikan, siapa pencatat, bagaimana suhu diukur, dan bagaimana pengulangan dilakukan.',
                    },
                  ]}
                />

                <div className="pt-2 text-xs font-semibold text-[#14577d]">
                  Literasi kimia: mengevaluasi rancangan · CT: algoritma
                </div>
              </div>
            )}

            {activePage === 'fase4' && (
              <div className="space-y-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  PjBL tahap 4 / STEM terpadu
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Melaksanakan dan memantau proyek
                </h2>
                <p className="text-sm leading-relaxed text-[#203249]">
                  Masukkan waktu pengamatan dalam detik. Gunakan data nyata hasil eksperimen; kolom kosong tidak dianggap bernilai nol. Kondisi A dan B harus berbeda hanya pada faktor yang diuji.
                </p>

                <div className="overflow-x-auto rounded-xl border border-[#dbe6ee]">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-[#eaf3f7] text-[#132d4e]">
                      <tr>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Kondisi</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Ulangan 1 (s)</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Ulangan 2 (s)</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Ulangan 3 (s)</th>
                        <th className="border-b border-[#dbe6ee] px-3 py-2.5 font-bold">Rata-rata (s)</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      <tr className="border-b border-[#e8eff4]">
                        <th className="px-3 py-2.5 font-bold text-[#087f77]">A</th>
                        {(['a1', 'a2', 'a3'] as const).map((field) => (
                          <td key={field} className="px-2.5 py-2">
                            <input
                              type="number"
                              min="0.01"
                              step="any"
                              value={answers[field]}
                              onChange={(e) => onChangeAnswer(field, e.target.value)}
                              aria-label={`Kondisi ${field}`}
                              className="w-24 rounded-md border border-[#b8cbd8] px-2.5 py-1.5 font-mono text-sm focus:border-[#087f77] focus:outline-none"
                            />
                          </td>
                        ))}
                        <td className="px-3 py-2.5 font-mono font-bold text-[#132d4e]">
                          {metrics.avgA !== null ? metrics.avgA.toFixed(2) : '—'}
                        </td>
                      </tr>
                      <tr>
                        <th className="px-3 py-2.5 font-bold text-[#176c9b]">B</th>
                        {(['b1', 'b2', 'b3'] as const).map((field) => (
                          <td key={field} className="px-2.5 py-2">
                            <input
                              type="number"
                              min="0.01"
                              step="any"
                              value={answers[field]}
                              onChange={(e) => onChangeAnswer(field, e.target.value)}
                              aria-label={`Kondisi ${field}`}
                              className="w-24 rounded-md border border-[#b8cbd8] px-2.5 py-1.5 font-mono text-sm focus:border-[#087f77] focus:outline-none"
                            />
                          </td>
                        ))}
                        <td className="px-3 py-2.5 font-mono font-bold text-[#132d4e]">
                          {metrics.avgB !== null ? metrics.avgB.toFixed(2) : '—'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowChart(true)}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#087f77] px-4 py-2 text-sm font-bold text-white hover:bg-[#066963]"
                  >
                    <BarChart3 className="h-4 w-4" />
                    Hitung dan tampilkan grafik
                  </button>

                  {(showChart || (metrics.avgA !== null && metrics.avgB !== null)) && (
                    <div className="mt-4 rounded-xl border border-[#dbe6ee] bg-[#f8fbfd] p-4" aria-live="polite">
                      {metrics.avgA === null || metrics.avgB === null ? (
                        <p className="text-sm text-[#3e5871]">
                          Isi minimal satu pengamatan positif pada setiap kondisi untuk membandingkan data.
                        </p>
                      ) : (
                        (() => {
                          const maxVal = Math.max(metrics.avgA, metrics.avgB);
                          const barWidth = (v: number) => Math.round((v / maxVal) * 340);
                          return (
                            <div>
                              <h3 className="text-base font-bold text-[#132d4e]">
                                Grafik rata-rata waktu (detik)
                              </h3>
                              <svg
                                className="mt-2 h-auto w-full max-w-xl rounded-lg border border-[#dbe6ee] bg-white"
                                viewBox="0 0 540 165"
                                role="img"
                                aria-label="Diagram batang rata-rata waktu"
                              >
                                <text x="18" y="48" fontSize="15" fontWeight="700" fill="#132d4e">
                                  A
                                </text>
                                <rect
                                  x="55"
                                  y="25"
                                  width={barWidth(metrics.avgA)}
                                  height="34"
                                  rx="4"
                                  fill="#087f77"
                                />
                                <text
                                  x={65 + barWidth(metrics.avgA)}
                                  y="47"
                                  fontSize="14"
                                  fontWeight="600"
                                  fill="#132d4e"
                                >
                                  {metrics.avgA.toFixed(2)} s
                                </text>

                                <text x="18" y="114" fontSize="15" fontWeight="700" fill="#132d4e">
                                  B
                                </text>
                                <rect
                                  x="55"
                                  y="91"
                                  width={barWidth(metrics.avgB)}
                                  height="34"
                                  rx="4"
                                  fill="#176c9b"
                                />
                                <text
                                  x={65 + barWidth(metrics.avgB)}
                                  y="113"
                                  fontSize="14"
                                  fontWeight="600"
                                  fill="#132d4e"
                                >
                                  {metrics.avgB.toFixed(2)} s
                                </text>
                              </svg>
                              <p className="mt-2.5 font-mono text-xs tabular-nums text-[#3e5871]">
                                Jumlah pengamatan: A = {metrics.aVals.length}, B = {metrics.bVals.length}. Indikator 1/t: A ={' '}
                                {metrics.invA?.toFixed(4)} s⁻¹ · B = {metrics.invB?.toFixed(4)} s⁻¹
                              </p>
                            </div>
                          );
                        })()
                      )}
                    </div>
                  )}
                </div>

                <FieldTextarea
                  id="f4a"
                  label="Pola apa yang terlihat? Jelaskan tanpa menyimpulkan sebab yang tidak diuji."
                  value={answers.f4a}
                  onChange={(v) => onChangeAnswer('f4a', v)}
                />
                <FieldTextarea
                  id="f4b"
                  label="Catatan kendala, data yang menyimpang, dan revisi sementara"
                  value={answers.f4b}
                  onChange={(v) => onChangeAnswer('f4b', v)}
                />

                <ScaffoldingBox
                  items={[
                    {
                      title: 'Bantuan 1 — lihat pola',
                      body: 'Bandingkan rata-rata waktu dan variasi antarulangan.',
                    },
                    {
                      title: 'Bantuan 2 — tafsir hati-hati',
                      body: 'Waktu lebih singkat menunjukkan titik akhir pengamatan tercapai lebih cepat, tetapi belum cukup untuk menyatakan nilai laju kimia absolut.',
                    },
                    {
                      title: 'Bantuan 3 — cek mutu data',
                      body: 'Apakah suhu berubah selama percobaan? Apakah ukuran tablet sama? Apakah kriteria berhenti stopwatch konsisten? Ulangi pengamatan bila ada kesalahan prosedur.',
                    },
                  ]}
                />

                <div className="pt-2 text-xs font-semibold text-[#14577d]">
                  Literasi kimia: menafsirkan bukti · CT: pengenalan pola
                </div>
              </div>
            )}

            {activePage === 'fase5' && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  PjBL tahap 5 / Science + Mathematics
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Menguji hasil dan produk
                </h2>
                <p className="text-sm text-[#203249]">
                  Uji apakah panduan demonstrasi menghasilkan data yang dapat diulang dan sesuai dengan penjelasan teori tumbukan.
                </p>

                <FieldTextarea
                  id="f5a"
                  label="Apa klaim utama kelompokmu? Sertakan bukti numerik dari tabel."
                  value={answers.f5a}
                  onChange={(v) => onChangeAnswer('f5a', v)}
                />
                <FieldTextarea
                  id="f5b"
                  label="Bagaimana data mendukung atau membatasi klaim tersebut?"
                  value={answers.f5b}
                  onChange={(v) => onChangeAnswer('f5b', v)}
                />
                <FieldTextarea
                  id="f5c"
                  label="Apa target waktu demonstrasi dan bagaimana kelompok memperkirakan pencapaiannya?"
                  value={answers.f5c}
                  onChange={(v) => onChangeAnswer('f5c', v)}
                />
                <FieldTextarea
                  id="f5d"
                  label="Ringkasan panduan demonstrasi akhir (tujuan, bahan, langkah, hasil, penjelasan)"
                  value={answers.f5d}
                  onChange={(v) => onChangeAnswer('f5d', v)}
                  rows={5}
                />

                <ScaffoldingBox
                  items={[
                    {
                      title: 'Bantuan 1 — klaim, bukti, penalaran',
                      body: 'Tulis klaim → angka dari data → hubungan dengan teori tumbukan.',
                    },
                    {
                      title: 'Bantuan 2 — evaluasi solusi',
                      body: 'Bandingkan hasil antarpengulangan, identifikasi ketidakpastian, lalu jelaskan apakah target realistis.',
                    },
                    {
                      title: 'Bantuan 3 — contoh bentuk jawaban',
                      body: '“Pada kondisi … rata-rata waktu … s, sedangkan … s pada kondisi …. Data ini konsisten/tidak konsisten dengan dugaan … karena …. Keterbatasan percobaan adalah ….” Isi dengan hasil sendiri.',
                    },
                  ]}
                />

                <div className="pt-2 text-xs font-semibold text-[#14577d]">
                  Literasi kimia: data dan bukti · CT: evaluasi
                </div>
              </div>
            )}

            {activePage === 'fase6' && (
              <div className="space-y-4">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  PjBL tahap 6 / STEM terpadu
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Mengevaluasi pengalaman belajar
                </h2>

                <FieldTextarea
                  id="f6a"
                  label="Bagian prosedur mana yang paling perlu diperbaiki? Mengapa?"
                  value={answers.f6a}
                  onChange={(v) => onChangeAnswer('f6a', v)}
                />
                <FieldTextarea
                  id="f6b"
                  label="Bantuan apa yang kamu gunakan pada awal proyek? Bagian apa yang sekarang dapat kamu kerjakan mandiri?"
                  value={answers.f6b}
                  onChange={(v) => onChangeAnswer('f6b', v)}
                />
                <FieldTextarea
                  id="f6c"
                  label="Bagaimana S, T, E, dan M saling membantu penyelesaian proyek?"
                  value={answers.f6c}
                  onChange={(v) => onChangeAnswer('f6c', v)}
                />
                <FieldTextarea
                  id="f6d"
                  label="Jika proyek diulang, apa keputusan baru berdasarkan data?"
                  value={answers.f6d}
                  onChange={(v) => onChangeAnswer('f6d', v)}
                />

                <div className="rounded-xl border border-[#bfe2df] bg-[#edf7f8] p-4 text-sm text-[#1d3f4a]">
                  Tantangan mandiri (tanpa membuka bantuan): tuliskan prosedur singkat untuk menguji faktor lain, termasuk variabel kontrol dan cara mengevaluasi data.
                </div>
                <textarea
                  id="f6e"
                  rows={4}
                  value={answers.f6e}
                  onChange={(e) => onChangeAnswer('f6e', e.target.value)}
                  aria-label="Tantangan mandiri"
                  className="w-full rounded-lg border border-[#b8cbd8] bg-white p-3 text-sm text-[#16293d] focus:border-[#087f77] focus:outline-none"
                />

                <div className="pt-2 text-xs font-semibold text-[#14577d]">
                  Literasi kimia: refleksi bukti · CT: abstraksi &amp; evaluasi
                </div>
              </div>
            )}

            {activePage === 'evaluasi' && (
              <div className="space-y-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  Asesmen pembelajaran
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Latihan formatif
                </h2>
                <p className="text-sm text-[#203249]">
                  Latihan ini memberikan umpan balik belajar. <strong>Bukan instrumen pretest/posttest penelitian</strong> dan belum melalui validasi pakar.
                </p>

                <div className="space-y-4">
                  {QUIZ_QUESTIONS.map((item, qIdx) => (
                    <div key={qIdx} className="rounded-xl border border-[#dbe6ee] p-4">
                      <div className="text-sm font-bold text-[#132d4e]">
                        {qIdx + 1}. {item.q}
                      </div>
                      <div className="mt-2.5 space-y-2">
                        {item.a.map((opt, oIdx) => (
                          <label
                            key={oIdx}
                            className="flex cursor-pointer items-start gap-2.5 text-sm text-[#203249]"
                          >
                            <input
                              type="radio"
                              name={`quiz_${qIdx}`}
                              checked={quizAnswers[qIdx] === oIdx}
                              onChange={() => onChangeQuizAnswer(qIdx, oIdx)}
                              className="mt-1 accent-[#087f77]"
                            />
                            <span>
                              {String.fromCharCode(65 + oIdx)}. {opt}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setQuizChecked(true)}
                  className="rounded-lg bg-[#087f77] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#066963]"
                >
                  Periksa jawaban
                </button>

                {quizChecked && (
                  <div
                    className="rounded-xl border border-[#bfe2df] bg-[#edf7f8] p-4 text-sm text-[#1d3f4a]"
                    aria-live="polite"
                  >
                    <div className="font-bold tabular-nums text-[#087f77]">
                      Skor latihan: {quizResult.score}/{quizResult.total}
                    </div>
                    <ul className="mt-2 space-y-1">
                      {quizResult.notes.map((n) => (
                        <li key={n.idx}>
                          <span className="font-semibold">
                            {n.idx}. {n.correct ? 'Benar' : 'Perlu ditinjau'}
                          </span>{' '}
                          — {n.why}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <h3 className="pt-2 text-lg font-bold text-[#132d4e]">Tugas uraian kontekstual</h3>
                <FieldTextarea
                  id="e1"
                  label="Sebuah kelompok menemukan waktu rata-rata kondisi A = 80 s dan B = 50 s. Apa yang dapat disimpulkan, dan informasi apa yang masih dibutuhkan untuk menjelaskan penyebabnya?"
                  value={answers.e1}
                  onChange={(v) => onChangeAnswer('e1', v)}
                />
                <FieldTextarea
                  id="e2"
                  label="Rancang prosedur singkat untuk memeriksa apakah perbedaan waktu tersebut dipengaruhi suhu, tanpa mengubah faktor lain."
                  value={answers.e2}
                  onChange={(v) => onChangeAnswer('e2', v)}
                />
                <FieldTextarea
                  id="e3"
                  label="Tuliskan langkah algoritmik untuk memeriksa data yang tidak konsisten."
                  value={answers.e3}
                  onChange={(v) => onChangeAnswer('e3', v)}
                />
              </div>
            )}

            {activePage === 'penutup' && (
              <div className="space-y-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  Penutup
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Glosarium dan sumber belajar
                </h2>
                <dl className="space-y-3 text-sm text-[#203249]">
                  <div>
                    <dt className="font-bold text-[#132d4e]">Laju reaksi</dt>
                    <dd className="text-[#3e5871]">Perubahan konsentrasi pereaksi atau produk per satuan waktu.</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#132d4e]">Teori tumbukan</dt>
                    <dd className="text-[#3e5871]">Model penjelasan reaksi berdasarkan tumbukan efektif partikel.</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#132d4e]">Variabel kontrol</dt>
                    <dd className="text-[#3e5871]">Faktor yang dijaga tetap untuk menguji pengaruh variabel bebas.</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#132d4e]">Scaffolding</dt>
                    <dd className="text-[#3e5871]">Bantuan sementara yang disesuaikan kebutuhan dan dikurangi bertahap.</dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[#132d4e]">Abstraksi</dt>
                    <dd className="text-[#3e5871]">Pemilihan informasi relevan untuk membentuk representasi masalah yang lebih sederhana.</dd>
                  </div>
                </dl>

                <div>
                  <h3 className="text-lg font-bold text-[#132d4e]">Landasan rancangan</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#203249]">
                    Struktur enam sintaks PjBL, pemetaan STEM, scaffolding literasi kimia dan berpikir komputasional, serta ruang lingkup materi mengikuti <em>Proposal Tesis Suharni (Hasil Revisi)</em>, khususnya Bab I (spesifikasi produk, Tabel 1.1–1.3) dan Bab II (kajian teori). Dasar konseptual yang disebut dalam proposal mencakup Shwartz et al. (2005), OECD (2016), Wood et al. (1976), dan Chongo et al. (2021). Daftar pustaka akademik lengkap perlu ditransfer dan diverifikasi pada versi validasi.
                  </p>
                </div>

                <div className="rounded-xl border border-[#ebd3a0] bg-[#fff9ed] p-4 text-sm text-[#4a3712]">
                  <strong>Status produk:</strong> Prototipe pengembangan awal. Media ilustrasi, simulasi, instrumen asesmen penelitian, dan rubrik validasi ahli masih memerlukan penyempurnaan. Jawaban hanya tersimpan secara lokal di browser, sehingga ekspor jawaban sebelum mengganti perangkat.
                </div>

                <div>
                  <button
                    type="button"
                    onClick={onExportTxt}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#087f77] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#066963]"
                  >
                    <Download className="h-4 w-4" />
                    Ekspor seluruh jawaban
                  </button>
                </div>

                <p className="border-t border-[#dbe6ee] pt-4 text-xs text-[#52657a]">
                  © 2026 Suharni — Prototipe akademik e-modul kimia untuk pengembangan dan validasi.
                </p>
              </div>
            )}

            {activePage === 'simulasi' && <ReactionSimulation />}

            {activePage === 'vidio' && (
              <div className="space-y-5">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#087f77]">
                  Media pembelajaran
                </div>
                <h2 className="font-display text-2xl font-bold text-[#132d4e] sm:text-3xl">
                  Vidio Pembelajaran Laju Reaksi
                </h2>
                <p className="text-sm leading-relaxed text-[#3e5871]">
                  Simak penjelasan vidio berikut untuk memperkuat pemahaman konsep laju reaksi sebelum atau sesudah melakukan percobaan proyek.
                </p>

                <div className="overflow-hidden rounded-xl border border-[#dbe6ee] bg-black shadow-xs">
                  <div className="relative aspect-video w-full">
                    <iframe
                      src="https://www.youtube.com/embed/K9j-A37ZwlU?rel=0"
                      title="Vidio Pembelajaran Laju Reaksi"
                      className="absolute inset-0 h-full w-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dbe6ee] bg-[#f8fbfd] px-4 py-3 text-sm">
                  <span className="text-[#3e5871]">
                    Jika pemutar tidak tampil, buka langsung melalui tautan YouTube:
                  </span>
                  <a
                    href="https://www.youtube.com/watch?v=K9j-A37ZwlU&utm_source=chatgpt.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#087f77] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#066963]"
                  >
                    Tonton di YouTube
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}

            {/* Bottom Prev / Next Stage Navigation */}
            <div className="no-print mt-8 flex items-center justify-between border-t border-[#e7eff4] pt-5">
              {prevPage ? (
                <button
                  type="button"
                  onClick={() => onSelectPage(prevPage.id)}
                  className="text-sm font-semibold text-[#176c9b] hover:underline"
                >
                  ← {prevPage.title}
                </button>
              ) : (
                <span />
              )}
              {nextPage ? (
                <button
                  type="button"
                  onClick={() => onSelectPage(nextPage.id)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#087f77] hover:underline"
                >
                  {nextPage.title}
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <span />
              )}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};

interface FieldTextareaProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

const FieldTextarea: React.FC<FieldTextareaProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
}) => (
  <div>
    <label htmlFor={id} className="block text-sm font-bold text-[#132d4e]">
      {label}
    </label>
    <textarea
      id={id}
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="mt-1.5 w-full rounded-lg border border-[#b8cbd8] bg-white p-3 text-sm text-[#16293d] focus:border-[#087f77] focus:outline-none"
    />
  </div>
);

interface ScaffoldingBoxProps {
  heading?: string;
  items: Array<{ title: string; body: string }>;
}

const ScaffoldingBox: React.FC<ScaffoldingBoxProps> = ({ heading, items }) => (
  <div className="rounded-xl border border-[#cfe2f5] bg-[#f3f8ff] p-4">
    {heading && <div className="mb-2 text-sm font-bold text-[#132d4e]">{heading}</div>}
    <div className="space-y-2">
      {items.map((item) => (
        <details
          key={item.title}
          className="rounded-lg border border-[#d4e4eb] bg-white px-3.5 py-2.5 text-sm"
        >
          <summary className="cursor-pointer font-bold text-[#155b79]">{item.title}</summary>
          <p className="mt-2 leading-relaxed text-[#203249]">{item.body}</p>
        </details>
      ))}
    </div>
  </div>
);
