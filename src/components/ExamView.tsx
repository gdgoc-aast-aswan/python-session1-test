import React, { useState, useEffect } from 'react';
import {
  ExamData,
  StudentSession,
  McqAnswers,
  CodeAnswers,
} from '../types/exam';
import { StorageService } from '../services/storage';
import { pyodideManager } from '../services/pyodide';
import { QuestionNavigator } from './QuestionNavigator';
import { McqQuestionCard } from './McqQuestionCard';
import { CodeQuestionCard } from './CodeQuestionCard';
import { SubmitModal } from './SubmitModal';
import { ChevronLeft, ChevronRight, Send, Loader2 } from 'lucide-react';

interface ExamViewProps {
  examData: ExamData;
  session: StudentSession;
  onSubmitExam: (
    mcq: McqAnswers,
    code: CodeAnswers,
    onStatusUpdate?: (status: string) => void
  ) => Promise<void>;
  isSubmitting: boolean;
}

export const ExamView: React.FC<ExamViewProps> = ({
  examData,
  session,
  onSubmitExam,
  isSubmitting,
}) => {
  const { mcq, code } = examData;
  const totalQuestions = mcq.length + code.length;

  // 1. Pre-warm Pyodide background loading immediately upon entering exam
  useEffect(() => {
    pyodideManager.init();
  }, []);

  // 2. Initialize answers and index from localStorage
  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const saved = StorageService.getCurrentIndex();
    return saved >= 0 && saved < totalQuestions ? saved : 0;
  });

  const [mcqAnswers, setMcqAnswers] = useState<McqAnswers>(() => {
    return StorageService.getMcqAnswers();
  });

  const [codeAnswers, setCodeAnswers] = useState<CodeAnswers>(() => {
    const saved = StorageService.getCodeAnswers();
    const initialized: CodeAnswers = { ...saved };
    code.forEach((q) => {
      if (!initialized[q.id]) {
        initialized[q.id] = {
          code: q.starter,
          output: '',
          error: '',
        };
      }
    });
    return initialized;
  });

  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [runningQuestionId, setRunningQuestionId] = useState<number | null>(null);
  const [isFinalRunning, setIsFinalRunning] = useState(false);
  const [finalRunProgress, setFinalRunProgress] = useState<string>('');

  // 3. Persist to localStorage whenever state changes
  useEffect(() => {
    StorageService.setCurrentIndex(currentIndex);
  }, [currentIndex]);

  useEffect(() => {
    StorageService.setMcqAnswers(mcqAnswers);
  }, [mcqAnswers]);

  useEffect(() => {
    StorageService.setCodeAnswers(codeAnswers);
  }, [codeAnswers]);

  // Handle MCQ selection
  const handleSelectMcq = (questionId: number, key: string) => {
    setMcqAnswers((prev) => ({
      ...prev,
      [questionId]: key,
    }));
  };

  const handleClearMcq = (questionId: number) => {
    setMcqAnswers((prev) => {
      const updated = { ...prev };
      delete updated[questionId];
      return updated;
    });
  };

  // Handle Code changes
  const handleCodeChange = (questionId: number, newCode: string) => {
    setCodeAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || { output: '', error: '' }),
        code: newCode,
      },
    }));
  };

  // Run Code via Pyodide Worker with 5-second timeout
  const handleRunCode = async (questionId: number) => {
    setRunningQuestionId(questionId);
    const codeToRun = codeAnswers[questionId]?.code ?? '';

    try {
      const result = await pyodideManager.runCode(codeToRun, 5000);

      setCodeAnswers((prev) => ({
        ...prev,
        [questionId]: {
          code: codeToRun,
          output: result.stdout,
          error: result.error,
        },
      }));
    } catch (err: any) {
      console.error('Execution error:', err);
      setCodeAnswers((prev) => ({
        ...prev,
        [questionId]: {
          code: codeToRun,
          output: '',
          error: 'An unexpected error occurred while executing Python.',
        },
      }));
    } finally {
      setRunningQuestionId(null);
    }
  };

  // Handle final sequential execution of all 5 coding questions at submission time
  const handleFinalSubmit = async () => {
    setIsFinalRunning(true);
    const updatedCodeAnswers: CodeAnswers = { ...codeAnswers };

    try {
      // C6: If Pyodide is still loading, wait up to 60s with visible message
      if (pyodideManager.getStatus() !== 'ready') {
        setFinalRunProgress('Preparing code runner…');
        await pyodideManager.waitForReady(60000);
      }

      for (let i = 0; i < code.length; i++) {
        const q = code[i];
        setFinalRunProgress(`Running Code Question ${q.id} of ${code.length}...`);
        const userCode = updatedCodeAnswers[q.id]?.code || q.starter;

        try {
          const runRes = await pyodideManager.runCode(userCode, 5000);
          updatedCodeAnswers[q.id] = {
            code: userCode,
            output: runRes.stdout,
            error: runRes.error,
          };
        } catch (e) {
          updatedCodeAnswers[q.id] = {
            code: userCode,
            output: '',
            error: 'PYODIDE_NOT_LOADED',
          };
        }
      }

      setCodeAnswers(updatedCodeAnswers);
      StorageService.setCodeAnswers(updatedCodeAnswers);

      setFinalRunProgress('Transmitting submission to server...');
      await onSubmitExam(mcqAnswers, updatedCodeAnswers, (status) => {
        setFinalRunProgress(status);
      });
    } catch (e) {
      console.error('Final submission run failed:', e);
    } finally {
      setIsFinalRunning(false);
      setFinalRunProgress('');
      setIsSubmitModalOpen(false);
    }
  };

  // Navigation handlers
  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isCurrentMcq = currentIndex < mcq.length;
  const currentMcqQuestion = isCurrentMcq ? mcq[currentIndex] : null;
  const currentCodeIndex = currentIndex - mcq.length;
  const currentCodeQuestion = !isCurrentMcq ? code[currentCodeIndex] : null;

  return (
    <div className="flex-1 flex flex-col pb-16">
      {/* Question Navigator */}
      <QuestionNavigator
        mcqQuestions={mcq}
        codeQuestions={code}
        currentIndex={currentIndex}
        mcqAnswers={mcqAnswers}
        codeAnswers={codeAnswers}
        onSelectQuestion={(idx) => {
          setCurrentIndex(idx);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSubmitClick={() => setIsSubmitModalOpen(true)}
      />

      {/* Main Question Display Area */}
      <div className="max-w-3xl mx-auto w-full px-4 sm:px-6 pt-6 flex-1 flex flex-col">
        {isCurrentMcq && currentMcqQuestion && (
          <McqQuestionCard
            key={currentMcqQuestion.id}
            question={currentMcqQuestion}
            questionNumber={currentIndex + 1}
            totalQuestions={totalQuestions}
            selectedOptionKey={mcqAnswers[currentMcqQuestion.id]}
            onSelectOption={(key) => handleSelectMcq(currentMcqQuestion.id, key)}
            onClearOption={() => handleClearMcq(currentMcqQuestion.id)}
          />
        )}

        {!isCurrentMcq && currentCodeQuestion && (
          <CodeQuestionCard
            key={currentCodeQuestion.id}
            question={currentCodeQuestion}
            questionNumber={currentCodeIndex + 1}
            totalQuestions={code.length}
            submission={
              codeAnswers[currentCodeQuestion.id] || {
                code: currentCodeQuestion.starter,
                output: '',
                error: '',
              }
            }
            onCodeChange={(newCode) => handleCodeChange(currentCodeQuestion.id, newCode)}
            onRunCode={() => handleRunCode(currentCodeQuestion.id)}
            isRunning={runningQuestionId === currentCodeQuestion.id}
          />
        )}

        {/* Bottom Navigation Toolbar */}
        <div className="mt-8 pt-4 border-t border-dark-gray-12 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-dark-gray-20 text-xs sm:text-sm font-semibold text-dark-gray hover:bg-light-blue-10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="text-xs text-dark-gray-60 font-semibold hidden sm:inline-block">
            {currentIndex + 1} of {totalQuestions}
          </span>

          {currentIndex < totalQuestions - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-semibold shadow-soft transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-green hover:bg-green text-white text-xs sm:text-sm font-bold shadow-soft transition-colors cursor-pointer"
            >
              <span>Submit Exam</span>
              <Send className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Confirmation & Final Sequential Run Modal */}
      <SubmitModal
        isOpen={isSubmitModalOpen}
        onClose={() => {
          if (!isFinalRunning && !isSubmitting) {
            setIsSubmitModalOpen(false);
          }
        }}
        onConfirmSubmit={handleFinalSubmit}
        isSubmitting={isFinalRunning || isSubmitting}
        statusText={finalRunProgress}
        mcqQuestions={mcq}
        codeQuestions={code}
        mcqAnswers={mcqAnswers}
        codeAnswers={codeAnswers}
      />
    </div>
  );
};
