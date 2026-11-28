import { useEffect, useMemo, useState } from 'react';
import { FlaskConical } from 'lucide-react';
import type {
  EModulAnswers,
  EModulFieldKey,
  EModulPageId,
  QuizAnswerMap,
} from './types/emodul';
import {
  calculateExperimentMetrics,
  exportWorkText,
  extractStageIconsFromHtml,
  fetchOriginalEModulHtml,
  loadSavedEModulState,
} from './lib/emodulData';
import { EModulWorkspace } from './components/EModulWorkspace';

export default function App() {
  const initialSaved = useMemo(() => loadSavedEModulState(), []);

  const [activePage, setActivePage] = useState<EModulPageId>('awal');
  const [seenPages, setSeenPages] = useState<Set<EModulPageId>>(initialSaved.seen);
  const [answers, setAnswers] = useState<EModulAnswers>(initialSaved.answers);
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswerMap>(initialSaved.quizAnswers);
  const [stageIcons, setStageIcons] = useState<string[]>([]);

  const metrics = useMemo(() => calculateExperimentMetrics(answers), [answers]);

  useEffect(() => {
    let active = true;
    fetchOriginalEModulHtml()
      .then((html) => {
        if (!active) return;
        setStageIcons(extractStageIconsFromHtml(html));
      })
      .catch(() => {
        // Fallback to numeric stage badges if icons cannot load
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectPage = (id: EModulPageId) => {
    setActivePage(id);
    setSeenPages((prev) => {
      const next = new Set(prev);
      next.add(id);
      localStorage.setItem('lr_seen', JSON.stringify([...next]));
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeAnswer = (field: EModulFieldKey, value: string) => {
    localStorage.setItem(`lr_${field}`, value);
    setAnswers((prev) => ({ ...prev, [field]: value }));
  };

  const handleChangeQuizAnswer = (qIndex: number, optionIndex: number) => {
    setQuizAnswers((prev) => {
      const next = { ...prev, [qIndex]: optionIndex };
      localStorage.setItem('lr_quiz', JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#f4f7fa] text-[#16293d]">
      <header className="no-print sticky top-0 z-30 border-b border-[#dbe5ee] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#087f77] text-white">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-sm font-bold leading-tight text-[#132d4e] sm:text-base">
                E-Modul Laju Reaksi
              </div>
              <div className="text-[11px] font-medium text-[#52657a]">
                PjBL–STEM &amp; Scaffolding · Fase F / Kelas XI
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <EModulWorkspace
          activePage={activePage}
          onSelectPage={handleSelectPage}
          seenPages={seenPages}
          stageIcons={stageIcons}
          answers={answers}
          onChangeAnswer={handleChangeAnswer}
          quizAnswers={quizAnswers}
          onChangeQuizAnswer={handleChangeQuizAnswer}
          metrics={metrics}
          onExportTxt={() => exportWorkText(initialSaved.identity, answers, quizAnswers)}
        />
      </main>
    </div>
  );
}
