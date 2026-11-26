import React, { useState, useEffect } from 'react';
import { ExamData, ExamStep, StudentSession, McqAnswers, CodeAnswers } from './types/exam';
import { StorageService } from './services/storage';
import { resumeExamSession, submitExamAnswers } from './services/api';
import { Header } from './components/Header';
import { WelcomeView } from './components/WelcomeView';
import { RegistrationView } from './components/RegistrationView';
import { ExamView } from './components/ExamView';
import { ResultView } from './components/ResultView';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';

export const App: React.FC = () => {
  const [examData, setExamData] = useState<ExamData | null>(null);
  const [session, setSession] = useState<StudentSession | null>(null);
  const [step, setStep] = useState<ExamStep>('welcome');
  const [isInitializing, setIsInitializing] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  // 1. Load questions.public.json as single source of truth
  useEffect(() => {
    async function loadData() {
      try {
        const baseUrl = import.meta.env.BASE_URL || './';
        const cleanBase = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
        const res = await fetch(`${cleanBase}questions.public.json`);
        if (!res.ok) {
          throw new Error(`Failed to load question bank (${res.status})`);
        }
        const data: ExamData = await res.json();
        setExamData(data);

        // 2. Check for completed result first
        const savedResult = StorageService.getResult();
        if (savedResult) {
          setStep('result');
          setIsInitializing(false);
          return;
        }

        // 3. Check for existing session in localStorage
        const savedSession = StorageService.getSession();
        if (savedSession && savedSession.token) {
          try {
            const verify = await resumeExamSession(savedSession.id, savedSession.token);
            if (verify.ok) {
              setSession(savedSession);
              setStep('exam');
            } else if (verify.reason === 'SUBMITTED') {
              // C5: If a pending submit payload + token exist in localStorage and resume says SUBMITTED,
              // call submit again with the stored payload to recover the replayed result
              const pending = StorageService.getPendingSubmission() as any;
              if (pending && pending.session && pending.session.token === savedSession.token) {
                try {
                  const replayRes = await submitExamAnswers(
                    savedSession,
                    pending.mcqAnswers || {},
                    pending.codeAnswers || {}
                  );
                  if (replayRes.ok) {
                    StorageService.setResult(replayRes);
                    StorageService.clearAnswersAndSession();
                    setStep('result');
                    return;
                  }
                } catch (replayErr) {
                  console.warn('Could not recover replayed submission result:', replayErr);
                }
              }
              setInitError(
                'This Registration ID has already been submitted. Contact the organizers if this is an error.'
              );
            } else {
              setInitError('Session expired or opened on another browser. Please register again.');
            }
          } catch (e) {
            // Server unreachable: allow student to continue saved exam locally without losing work
            console.warn('Server unreachable during resume verification, continuing local session:', e);
            setSession(savedSession);
            setStep('exam');
          }
        }
      } catch (err: any) {
        console.error('Initialization error:', err);
        setInitError('Unable to load exam materials. Please refresh the page.');
      } finally {
        setIsInitializing(false);
      }
    }

    loadData();
  }, []);

  const handleStartClick = () => {
    setStep('register');
  };

  const handleRegistrationSuccess = (newSession: StudentSession) => {
    setSession(newSession);
    setStep('exam');
  };

  const handleSubmitExam = async (
    mcqAnswers: McqAnswers,
    codeAnswers: CodeAnswers,
    onStatusUpdate?: (status: string) => void
  ) => {
    if (!session || isSubmitting) return;

    setIsSubmitting(true);
    setSubmissionError(null);

    // Persist pending payload in localStorage for network resilience
    const pendingPayload = {
      session,
      mcqAnswers,
      codeAnswers,
      timestamp: Date.now(),
    };
    StorageService.setPendingSubmission(pendingPayload);

    try {
      const response = await submitExamAnswers(
        session,
        mcqAnswers,
        codeAnswers,
        6,
        onStatusUpdate
      );
      if (response.ok) {
        // Store result for results view
        StorageService.setResult(response);
        // Clear saved answers, in-progress code, and token from localStorage ONLY after successful result
        StorageService.clearAnswersAndSession();
        setStep('result');
      } else {
        if (response.reason === 'SUBMITTED') {
          setSubmissionError('This exam has already been submitted.');
          // Do NOT clear answers on failure!
        } else {
          setSubmissionError(response.message || 'Submission could not be recorded by the server.');
        }
      }
    } catch (err: any) {
      console.error('Submission error:', err);
      setSubmissionError(
        err.message ||
          'Saving your answers failed due to a network issue. Your answers are safely stored in your browser. Please click retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
          <p className="text-sm font-semibold text-dark-blue">Loading Exam Environment...</p>
          <p className="text-xs text-dark-gray-60 mt-1">GDGoC AAST Aswan Data Science</p>
        </div>
      </div>
    );
  }

  if (initError || !examData) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full p-6 rounded-2xl border border-red-light bg-red-tint">
            <AlertCircle className="w-8 h-8 text-red mx-auto mb-3" />
            <h2 className="text-base font-bold text-dark-blue mb-1">Registration Notice</h2>
            <p className="text-xs text-dark-gray leading-relaxed mb-4">
              {initError || 'Failed to load exam data.'}
            </p>
            <button
              onClick={() => {
                setInitError(null);
                setStep('register');
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-primary hover:bg-primary-hover shadow-soft cursor-pointer"
            >
              Start New Attempt
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-dark-gray selection:bg-light-blue-20 selection:text-dark-blue">
      <Header session={session} />

      {submissionError && (
        <div className="bg-red-light border-b border-red px-4 py-3 sticky top-[68px] z-40">
          <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-red font-medium">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{submissionError}</span>
            </div>
            <button
              onClick={() => {
                const pending = StorageService.getPendingSubmission() as any;
                if (pending) {
                  handleSubmitExam(pending.mcqAnswers, pending.codeAnswers);
                }
              }}
              disabled={isSubmitting}
              className="flex items-center gap-1 px-3 py-1 bg-white border border-red text-red rounded-lg font-bold hover:bg-red-tint transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''}`} />
              <span>Retry Submission</span>
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col">
        {step === 'welcome' && (
          <WelcomeView meta={examData.exam} onStartClick={handleStartClick} />
        )}

        {step === 'register' && (
          <RegistrationView
            onSuccess={handleRegistrationSuccess}
            onBack={() => setStep('welcome')}
          />
        )}

        {step === 'exam' && session && (
          <ExamView
            examData={examData}
            session={session}
            onSubmitExam={handleSubmitExam}
            isSubmitting={isSubmitting}
          />
        )}

        {step === 'result' && (
          <ResultView
            result={StorageService.getResult() || { ok: true, mcqScore: 0, codeScore: 0, total: 0 }}
            examData={examData}
          />
        )}
      </main>
    </div>
  );
};

export default App;
