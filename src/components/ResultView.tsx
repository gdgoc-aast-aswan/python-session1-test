import React from 'react';
import { ExamData, ExamResultResponse } from '../types/exam';
import {
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  AlertTriangle,
  Code2,
  Terminal,
  FileCheck,
  Check,
  X,
} from 'lucide-react';

interface ResultViewProps {
  result: ExamResultResponse;
  examData?: ExamData | null;
}

export const ResultView: React.FC<ResultViewProps> = ({ result, examData }) => {
  const mcqScore = result?.mcqScore ?? 0;
  const codeScore = result?.codeScore ?? 0;
  const total = result?.total ?? mcqScore + codeScore;
  const mcqReview = result?.review?.mcq || [];
  const codeReview = result?.review?.code || [];

  // Dynamic friendly message depending on score
  let message = 'Thank you for taking the exam! Review the solutions below and keep coding.';
  let badgeColor = 'text-primary bg-light-blue-15 border-light-blue-30';

  if (total >= 18) {
    message = "Outstanding achievement! You've mastered Session 1 fundamentals with flying colors.";
    badgeColor = 'text-green bg-green-light border-green';
  } else if (total >= 14) {
    message = 'Great job! You demonstrated a solid grasp of core Python programming concepts.';
    badgeColor = 'text-primary bg-light-blue-15 border-light-blue-30';
  } else if (total >= 10) {
    message = 'Good effort! You understand the foundations. Keep practicing to strengthen your skills.';
    badgeColor = 'text-yellow bg-yellow-light border-yellow';
  }

  // Lookup helper for question details
  const getMcqQuestion = (id: number) => {
    return examData?.mcq?.find((q) => q.id === id);
  };

  const getCodeQuestion = (id: number) => {
    return examData?.code?.find((q) => q.id === id);
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 space-y-8">
      {/* Big Score Card */}
      <div className="bg-white rounded-3xl border border-dark-gray-12 shadow-soft-md p-6 sm:p-10 text-center relative overflow-hidden">
        {/* Subtle decorative background accent */}
        <div className="absolute top-0 left-0 right-0 h-2 flex">
          <div className="flex-1 bg-primary" />
          <div className="flex-1 bg-red" />
          <div className="flex-1 bg-yellow" />
          <div className="flex-1 bg-green" />
        </div>

        <div className="inline-flex p-3 rounded-2xl bg-light-blue-15 text-primary mb-4 shadow-soft">
          <Award className="w-8 h-8 sm:w-10 sm:h-10" />
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-dark-blue tracking-tight mb-2">
          Exam Completed & Recorded
        </h1>
        <p className="text-xs sm:text-sm text-dark-gray-60 max-w-xl mx-auto mb-6">
          Your answers have been verified and permanently stored in the session record.
        </p>

        {/* Big Total Score Display */}
        <div className="inline-block p-6 sm:p-8 rounded-3xl bg-light-blue-10 border border-light-blue-20 shadow-soft mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-dark-blue block mb-1">
            Total Score
          </span>
          <div className="text-4xl sm:text-6xl font-extrabold text-dark-blue tracking-tight font-mono">
            {total} <span className="text-xl sm:text-2xl text-dark-gray-55 font-normal">/ 20</span>
          </div>
          <div className={`mt-3 inline-block px-3 py-1 rounded-full text-xs font-bold border ${badgeColor}`}>
            {message}
          </div>
        </div>

        {/* Breakdown Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto">
          <div className="p-4 rounded-2xl bg-white border border-dark-gray-12 flex items-center justify-between shadow-soft">
            <div className="text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-dark-gray-60 block">
                MCQ Section
              </span>
              <span className="text-xs text-dark-gray-55">15 Questions</span>
            </div>
            <span className="text-xl sm:text-2xl font-extrabold text-dark-blue font-mono">
              {mcqScore} <span className="text-sm font-normal text-dark-gray-55">/ 15</span>
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-dark-gray-12 flex items-center justify-between shadow-soft">
            <div className="text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-dark-gray-60 block">
                Coding Tasks
              </span>
              <span className="text-xs text-dark-gray-55">5 Challenges</span>
            </div>
            <span className="text-xl sm:text-2xl font-extrabold text-dark-blue font-mono">
              {codeScore} <span className="text-sm font-normal text-dark-gray-55">/ 5</span>
            </span>
          </div>
        </div>

        {/* Organizer Review Note */}
        <div className="mt-6 p-4 rounded-2xl bg-yellow-tint border border-yellow-light text-left flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow flex-shrink-0 mt-0.5" />
          <div className="text-xs text-dark-gray leading-relaxed">
            <strong className="text-dark-blue block mb-0.5">Note on Coding Challenges:</strong>
            Automatic grading checks expected output and required keywords. Coding solutions may also be reviewed manually by the organizers for logical approach and edge cases.
          </div>
        </div>
      </div>

      {/* Section 1: MCQ Review */}
      {mcqReview.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-dark-gray-12 pb-3">
            <FileCheck className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-dark-blue">
              Section 1: Multiple Choice Review
            </h2>
            <span className="text-xs font-semibold text-dark-gray-60 ml-auto">
              {mcqScore} / 15 Correct
            </span>
          </div>

          <div className="space-y-4">
            {mcqReview.map((item) => {
              const qDetails = getMcqQuestion(item.id);
              const isCorrect = item.isCorrect;

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border p-5 transition-all shadow-soft ${
                    isCorrect
                      ? 'border-green-light bg-white'
                      : 'border-red-light bg-red-tint'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-dark-blue">
                      Question {item.id} {qDetails?.topic ? `• ${qDetails.topic}` : ''}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        isCorrect
                          ? 'bg-green-light text-green border border-green'
                          : 'bg-red-light text-red border border-red'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Correct (+1)
                        </>
                      ) : (
                        <>
                          <X className="w-3.5 h-3.5" /> Incorrect (0)
                        </>
                      )}
                    </span>
                  </div>

                  {qDetails && (
                    <p className="text-sm font-semibold text-dark-blue mb-3">
                      {qDetails.question}
                    </p>
                  )}

                  {qDetails?.code && (
                    <div className="mb-3 p-3 rounded-xl bg-light-blue-10 border border-dark-gray-12 overflow-x-auto">
                      <pre className="font-mono text-xs text-dark-gray whitespace-pre">
                        {qDetails.code}
                      </pre>
                    </div>
                  )}

                  {/* Answers summary comparison */}
                  <div className="flex flex-wrap gap-4 pt-2 border-t border-dark-gray-8 text-xs">
                    <div>
                      <span className="text-dark-gray-60 block">Your Answer:</span>
                      <span
                        className={`font-mono font-bold ${
                          isCorrect ? 'text-green' : 'text-red'
                        }`}
                      >
                        {item.selected ? `Option ${item.selected}` : 'No answer selected'}
                      </span>
                    </div>

                    {!isCorrect && (
                      <div>
                        <span className="text-dark-gray-60 block">Correct Answer:</span>
                        <span className="font-mono font-bold text-green">
                          Option {item.correct}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Section 2: Coding Review */}
      {codeReview.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-dark-gray-12 pb-3">
            <Code2 className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-dark-blue">
              Section 2: Coding Challenges Review
            </h2>
            <span className="text-xs font-semibold text-dark-gray-60 ml-auto">
              {codeScore} / 5 Passed
            </span>
          </div>

          <div className="space-y-6">
            {codeReview.map((item) => {
              const qDetails = getCodeQuestion(item.id);
              const passed = item.pass;

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-soft space-y-4 ${
                    passed
                      ? 'border-green-light'
                      : 'border-red-light bg-red-tint'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-gray-8 pb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-dark-blue">
                      Challenge {item.id} {qDetails?.title ? `• ${qDetails.title}` : ''}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                        passed
                          ? 'bg-green-light text-green border border-green'
                          : 'bg-red-light text-red border border-red'
                      }`}
                    >
                      {passed ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> PASS (+1)
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> FAIL (0)
                        </>
                      )}
                    </span>
                  </div>

                  {qDetails?.task && (
                    <p className="text-xs sm:text-sm text-dark-gray font-medium">
                      <strong className="text-dark-blue">Task:</strong> {qDetails.task}
                    </p>
                  )}

                  {/* Student Code */}
                  {item.studentCode && (
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-dark-blue block mb-1">
                        Your Submitted Code:
                      </span>
                      <pre className="font-mono text-xs text-dark-gray bg-white p-3.5 rounded-xl border border-dark-gray-12 overflow-x-auto whitespace-pre leading-relaxed">
                        {item.studentCode}
                      </pre>
                    </div>
                  )}

                  {/* Output vs Expected */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white border border-dark-gray-12">
                      <span className="font-bold text-dark-gray-60 block mb-1">
                        Your Output:
                      </span>
                      <pre className="font-mono text-dark-gray font-semibold whitespace-pre">
                        {item.studentOutput ? item.studentOutput.trim() : '<No output printed>'}
                      </pre>
                    </div>

                    <div className="p-3 rounded-xl bg-light-blue-10 border border-light-blue-20">
                      <span className="font-bold text-primary block mb-1">
                        Expected Output:
                      </span>
                      <pre className="font-mono text-dark-blue font-bold whitespace-pre">
                        {item.expectedOutput || qDetails?.expectedOutput}
                      </pre>
                    </div>
                  </div>

                  {/* Model Solution */}
                  {item.solution && (
                    <div className="pt-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-dark-blue flex items-center gap-1.5 mb-1">
                        <Terminal className="w-3.5 h-3.5 text-primary" /> Model Solution:
                      </span>
                      <pre className="font-mono text-xs text-dark-blue bg-light-blue-10 p-3.5 rounded-xl border border-light-blue-20 overflow-x-auto whitespace-pre leading-relaxed font-semibold">
                        {item.solution}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Simple Friendly Closing Message */}
      <div className="text-center py-6 border-t border-dark-gray-12">
        <p className="text-xs text-dark-gray-60">
          This session attempt has ended. You may close this tab or return to session materials.
        </p>
        <p className="text-[11px] font-semibold text-primary mt-1">
          GDGoC AAST Aswan — Data Science Team
        </p>
      </div>
    </div>
  );
};
