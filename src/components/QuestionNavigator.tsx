import React from 'react';
import { McqQuestion, CodeQuestion, McqAnswers, CodeAnswers } from '../types/exam';
import { PythonStatusBadge } from './PythonStatusBadge';
import { CheckCircle2, ChevronRight, ChevronLeft } from 'lucide-react';

interface QuestionNavigatorProps {
  mcqQuestions: McqQuestion[];
  codeQuestions: CodeQuestion[];
  currentIndex: number;
  mcqAnswers: McqAnswers;
  codeAnswers: CodeAnswers;
  onSelectQuestion: (index: number) => void;
  onSubmitClick: () => void;
}

export const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({
  mcqQuestions,
  codeQuestions,
  currentIndex,
  mcqAnswers,
  codeAnswers,
  onSelectQuestion,
  onSubmitClick,
}) => {
  const totalQuestions = mcqQuestions.length + codeQuestions.length;

  const isAnswered = (index: number): boolean => {
    if (index < mcqQuestions.length) {
      const q = mcqQuestions[index];
      return !!mcqAnswers[q.id];
    } else {
      const codeIdx = index - mcqQuestions.length;
      const q = codeQuestions[codeIdx];
      const ans = codeAnswers[q.id];
      return !!(ans && ans.code && ans.code.trim() !== '' && ans.code.trim() !== q.starter.trim());
    }
  };

  let answeredCount = 0;
  for (let i = 0; i < totalQuestions; i++) {
    if (isAnswered(i)) answeredCount++;
  }

  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  return (
    <div className="bg-white border-b border-dark-gray-12 sticky top-[68px] z-20 shadow-soft">
      <div className="max-w-5xl mx-auto px-4 py-3 sm:px-6">
        {/* Progress Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-dark-blue">Progress:</span>
            <span className="text-dark-gray font-semibold">
              {answeredCount} / {totalQuestions} answered ({progressPercent}%)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <PythonStatusBadge />
            <button
              onClick={onSubmitClick}
              className="px-3 py-1 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold text-xs transition-colors shadow-soft cursor-pointer"
            >
              Submit Exam
            </button>
          </div>
        </div>

        {/* Progress Track */}
        <div className="w-full h-1.5 bg-dark-gray-8 rounded-full overflow-hidden mb-3">
          <div
            className="h-full bg-primary transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Question Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
          {/* Section 1: MCQ Pills */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="text-[10px] uppercase font-bold text-dark-gray-60 tracking-wider mr-1">
              MCQ
            </span>
            {mcqQuestions.map((q, idx) => {
              const answered = isAnswered(idx);
              const isCurrent = idx === currentIndex;

              let btnClasses =
                'w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-semibold flex items-center justify-center transition-all flex-shrink-0 ';

              if (isCurrent) {
                btnClasses += 'border-2 border-primary bg-primary-light text-primary font-bold shadow-soft';
              } else if (answered) {
                btnClasses += 'bg-primary text-white shadow-soft';
              } else {
                btnClasses += 'bg-dark-gray-8 text-dark-gray-60 border border-dark-gray-12 hover:bg-light-blue-15';
              }

              return (
                <button
                  key={q.id}
                  onClick={() => onSelectQuestion(idx)}
                  className={btnClasses}
                  title={`MCQ ${q.id} - ${q.topic}`}
                  aria-label={`Jump to question ${idx + 1}`}
                >
                  {q.id}
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div className="h-5 w-[1px] bg-dark-gray-20 mx-1 flex-shrink-0" />

          {/* Section 2: Code Pills */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="text-[10px] uppercase font-bold text-dark-gray-60 tracking-wider mr-1">
              Code
            </span>
            {codeQuestions.map((q, idx) => {
              const globalIdx = mcqQuestions.length + idx;
              const answered = isAnswered(globalIdx);
              const isCurrent = globalIdx === currentIndex;

              let btnClasses =
                'w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-semibold flex items-center justify-center transition-all flex-shrink-0 ';

              if (isCurrent) {
                btnClasses += 'border-2 border-primary bg-primary-light text-primary font-bold shadow-soft';
              } else if (answered) {
                btnClasses += 'bg-primary text-white shadow-soft';
              } else {
                btnClasses += 'bg-dark-gray-8 text-dark-gray-60 border border-dark-gray-12 hover:bg-light-blue-15';
              }

              return (
                <button
                  key={q.id}
                  onClick={() => onSelectQuestion(globalIdx)}
                  className={btnClasses}
                  title={`Code ${q.id} - ${q.title}`}
                  aria-label={`Jump to code question ${idx + 1}`}
                >
                  C{q.id}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
