import React from 'react';
import { AlertTriangle, CheckCircle2, X, Loader2 } from 'lucide-react';
import { McqQuestion, CodeQuestion, McqAnswers, CodeAnswers } from '../types/exam';

interface SubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSubmit: () => void;
  isSubmitting: boolean;
  statusText?: string;
  mcqQuestions: McqQuestion[];
  codeQuestions: CodeQuestion[];
  mcqAnswers: McqAnswers;
  codeAnswers: CodeAnswers;
}

export const SubmitModal: React.FC<SubmitModalProps> = ({
  isOpen,
  onClose,
  onConfirmSubmit,
  isSubmitting,
  statusText,
  mcqQuestions,
  codeQuestions,
  mcqAnswers,
  codeAnswers,
}) => {
  if (!isOpen) return null;

  const totalQuestions = mcqQuestions.length + codeQuestions.length;

  const unansweredList: string[] = [];

  mcqQuestions.forEach((q) => {
    if (!mcqAnswers[q.id]) {
      unansweredList.push(`MCQ Q${q.id}`);
    }
  });

  codeQuestions.forEach((q) => {
    const ans = codeAnswers[q.id];
    if (!ans || !ans.code || ans.code.trim() === '' || ans.code.trim() === q.starter.trim()) {
      unansweredList.push(`Code C${q.id}`);
    }
  });

  const answeredCount = totalQuestions - unansweredList.length;
  const hasUnanswered = unansweredList.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-gray-60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-modal-title"
    >
      <div className="bg-white rounded-2xl border border-dark-gray-12 shadow-soft-lg max-w-md w-full p-6 sm:p-7 relative animate-in fade-in zoom-in-95 duration-200">
        {!isSubmitting && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-dark-gray-40 hover:text-dark-gray transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        <div className="text-center mb-5">
          <div
            className={`w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center ${
              hasUnanswered ? 'bg-yellow-light text-yellow' : 'bg-green-light text-green'
            }`}
          >
            {hasUnanswered ? (
              <AlertTriangle className="w-6 h-6" />
            ) : (
              <CheckCircle2 className="w-6 h-6" />
            )}
          </div>
          <h2 id="submit-modal-title" className="text-lg font-bold text-dark-blue">
            {hasUnanswered ? 'Submit with Unanswered Questions?' : 'Ready to Submit Exam?'}
          </h2>
          <p className="text-xs text-dark-gray-60 mt-1">
            You have completed <strong className="text-dark-blue">{answeredCount} of {totalQuestions}</strong> questions.
          </p>
        </div>

        {/* Warning list if unanswered */}
        {hasUnanswered ? (
          <div className="p-3.5 rounded-xl bg-yellow-tint border border-yellow-light text-xs text-dark-gray mb-6">
            <p className="font-bold text-dark-blue mb-1">
              {unansweredList.length} question(s) remain unanswered:
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2 max-h-24 overflow-y-auto">
              {unansweredList.map((item) => (
                <span
                  key={item}
                  className="px-2 py-0.5 rounded-md bg-white border border-yellow text-[11px] font-semibold text-dark-blue"
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-dark-gray-60 mt-2">
              Unanswered questions will receive 0 points. You cannot modify your answers once submitted.
            </p>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-green-tint border border-green-light text-xs text-dark-gray mb-6 text-center">
            <p className="font-semibold text-dark-blue">
              All questions have an answer recorded! Once submitted, your exam will be graded automatically.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl border border-dark-gray-20 text-xs font-semibold text-dark-gray hover:bg-light-blue-10 transition-colors disabled:opacity-50 cursor-pointer text-center"
          >
            Review Questions
          </button>

          <button
            type="button"
            onClick={onConfirmSubmit}
            disabled={isSubmitting}
            className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold shadow-soft transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="truncate">{statusText || 'Submitting...'}</span>
              </>
            ) : (
              <span>Confirm & Submit</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
