import React from 'react';
import { McqQuestion } from '../types/exam';
import { HelpCircle, Terminal, Check } from 'lucide-react';

interface McqQuestionCardProps {
  question: McqQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedOptionKey?: string;
  onSelectOption: (key: string) => void;
  onClearOption: () => void;
}

export const McqQuestionCard: React.FC<McqQuestionCardProps> = ({
  question,
  questionNumber,
  totalQuestions,
  selectedOptionKey,
  onSelectOption,
  onClearOption,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-dark-gray-12 shadow-soft p-5 sm:p-8">
      {/* Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-light-blue-15 text-primary text-xs font-bold uppercase tracking-wider">
            Question {questionNumber} of {totalQuestions}
          </span>
          <span className="text-xs font-semibold text-dark-gray-60">
            • 1 Point
          </span>
        </div>

        <span className="text-xs font-medium text-dark-blue bg-white border border-dark-gray-12 px-2.5 py-0.5 rounded-md">
          {question.topic}
        </span>
      </div>

      {/* Question Prompt */}
      <h2 className="text-base sm:text-lg font-bold text-dark-blue mb-4 leading-snug">
        {question.question}
      </h2>

      {/* Optional Python Code Snippet */}
      {question.code && question.code.trim() !== '' && (
        <div className="mb-6 rounded-xl border border-dark-gray-12 bg-light-blue-10 overflow-hidden shadow-soft">
          <div className="flex items-center justify-between px-3.5 py-1.5 bg-white border-b border-dark-gray-8 text-[11px] font-semibold text-dark-gray-60">
            <span className="flex items-center gap-1.5 text-primary">
              <Terminal className="w-3.5 h-3.5" />
              Python 3 Snippet
            </span>
            <span className="text-dark-gray-40 font-mono">Trace</span>
          </div>
          <div className="p-3.5 sm:p-4 overflow-x-auto">
            <pre className="font-mono text-xs sm:text-sm text-dark-gray leading-relaxed whitespace-pre">
              {question.code}
            </pre>
          </div>
        </div>
      )}

      {/* Options List */}
      <div className="space-y-3" role="radiogroup" aria-labelledby="mcq-options-label">
        <p id="mcq-options-label" className="sr-only">
          Select one option
        </p>

        {question.options.map((opt) => {
          const isSelected = selectedOptionKey === opt.key;

          let cardStyle =
            'relative w-full p-3.5 sm:p-4 rounded-xl border text-left transition-all flex items-start gap-3.5 cursor-pointer select-none ';

          if (isSelected) {
            cardStyle +=
              'border-2 border-primary bg-primary-light shadow-soft text-dark-blue';
          } else {
            cardStyle +=
              'border-dark-gray-12 bg-white hover:border-light-blue hover:bg-light-blue-10 text-dark-gray';
          }

          return (
            <div
              key={opt.key}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onClick={() => onSelectOption(opt.key)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  onSelectOption(opt.key);
                }
              }}
              className={cardStyle}
            >
              {/* Radio Indicator */}
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors mt-0.5 ${
                  isSelected
                    ? 'bg-primary text-white shadow-soft'
                    : 'border border-dark-gray-20 bg-white text-dark-gray-60'
                }`}
              >
                {isSelected ? <Check className="w-3.5 h-3.5" /> : opt.key}
              </div>

              {/* Option Text / Code */}
              <div className="flex-1 overflow-x-auto min-w-0">
                {question.optionsAreCode ? (
                  <pre className="font-mono text-xs sm:text-sm text-dark-gray whitespace-pre leading-relaxed">
                    {opt.text}
                  </pre>
                ) : (
                  <span className="text-sm font-medium text-dark-gray leading-normal block">
                    {opt.text}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Clear Option Footer */}
      {selectedOptionKey && (
        <div className="mt-4 pt-3 border-t border-dark-gray-8 flex justify-end">
          <button
            type="button"
            onClick={onClearOption}
            className="text-xs font-semibold text-dark-gray-60 hover:text-red transition-colors cursor-pointer"
          >
            Clear selection
          </button>
        </div>
      )}
    </div>
  );
};
