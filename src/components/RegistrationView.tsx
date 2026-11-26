import React, { useState } from 'react';
import { User, Hash, AlertCircle, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { StudentSession } from '../types/exam';
import { startExamSession } from '../services/api';
import { StorageService } from '../services/storage';

interface RegistrationViewProps {
  onSuccess: (session: StudentSession) => void;
  onBack: () => void;
}

export const RegistrationView: React.FC<RegistrationViewProps> = ({ onSuccess, onBack }) => {
  const [fullName, setFullName] = useState('');
  const [regId, setRegId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [retryStatus, setRetryStatus] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [canRetry, setCanRetry] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }
    const trimmedName = fullName.trim();
    const trimmedId = regId.trim();

    if (!trimmedName || !trimmedId) {
      setErrorMessage('Please enter both your Full Name and Registration Number.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setRetryStatus(null);
    setIsDuplicate(false);
    setCanRetry(false);

    // C1: Generate clientNonce with crypto.randomUUID(), store in localStorage BEFORE sending, reuse on retry
    let clientNonce = localStorage.getItem('gdgoc_reg_nonce');
    const storedRegId = localStorage.getItem('gdgoc_reg_nonce_id');
    if (!clientNonce || storedRegId !== trimmedId) {
      clientNonce = crypto.randomUUID();
      localStorage.setItem('gdgoc_reg_nonce', clientNonce);
      localStorage.setItem('gdgoc_reg_nonce_id', trimmedId);
    }

    try {
      const response = await startExamSession(
        trimmedName,
        trimmedId,
        clientNonce,
        (status) => setRetryStatus(status)
      );

      if (!response.ok) {
        if (response.reason === 'DUPLICATE') {
          setIsDuplicate(true);
          setErrorMessage(
            'This Registration ID has already been used. Each student can take the exam once. Contact the organizers if this is a mistake.'
          );
        } else {
          setErrorMessage(response.message || 'Unable to register session. Please check with an organizer.');
        }
        setIsLoading(false);
        setRetryStatus(null);
        return;
      }

      if (!response.token) {
        throw new Error('No session token received from the server.');
      }

      // Successful registration: clear pending registration nonce
      localStorage.removeItem('gdgoc_reg_nonce');
      localStorage.removeItem('gdgoc_reg_nonce_id');

      const session: StudentSession = {
        name: trimmedName,
        id: trimmedId,
        token: response.token,
      };

      // Persist session to localStorage for seamless refresh/resume
      StorageService.setSession(session);
      onSuccess(session);
    } catch (err: any) {
      console.error('Registration error:', err);
      if (err.message === 'MISSING_SCRIPT_URL') {
        setErrorMessage('Exam server URL is not configured. Please contact the exam administrator.');
      } else {
        setErrorMessage(
          err.message ||
            'Unable to connect to the exam server. Please check your internet connection and retry.'
        );
        setCanRetry(true);
      }
    } finally {
      setIsLoading(false);
      setRetryStatus(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-70px)] py-8 px-4 sm:px-6 flex flex-col items-center justify-center relative">
      <div className="max-w-md w-full bg-white rounded-2xl border border-dark-gray-12 shadow-soft-md p-6 sm:p-8">
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-dark-gray-60 hover:text-primary mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Instructions</span>
        </button>

        <div className="mb-6">
          <div className="w-10 h-10 rounded-xl bg-light-blue-15 flex items-center justify-center text-primary mb-3">
            <User className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-dark-blue">Student Registration</h2>
          <p className="text-xs text-dark-gray-60 mt-1">
            Please enter your university details to begin your exam attempt.
          </p>
        </div>

        {errorMessage && (
          <div
            className={`p-4 rounded-xl border mb-6 text-xs leading-relaxed flex items-start gap-3 ${
              isDuplicate
                ? 'bg-red-light border-red text-red'
                : 'bg-red-tint border-red-light text-red'
            }`}
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">{isDuplicate ? 'Attempt Already Registered' : 'Registration Alert'}</p>
              <p className="mt-0.5">{errorMessage}</p>
              {canRetry && (
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red text-red font-semibold hover:bg-red-tint text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Connection</span>
                </button>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fullName" className="block text-xs font-bold uppercase tracking-wider text-dark-blue mb-1.5">
              Full Name <span className="text-red">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-dark-gray-40">
                <User className="w-4 h-4" />
              </div>
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                required
                disabled={isLoading}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Mariam Ahmed"
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-dark-gray-20 bg-white text-dark-gray placeholder-dark-gray-40 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label htmlFor="regId" className="block text-xs font-bold uppercase tracking-wider text-dark-blue mb-1.5">
              Registration Number / ID <span className="text-red">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-dark-gray-40">
                <Hash className="w-4 h-4" />
              </div>
              <input
                id="regId"
                type="text"
                autoComplete="off"
                required
                disabled={isLoading}
                value={regId}
                onChange={(e) => setRegId(e.target.value)}
                placeholder="e.g. 21100456"
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-dark-gray-20 bg-white text-dark-gray placeholder-dark-gray-40 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all disabled:opacity-60"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading || !fullName.trim() || !regId.trim()}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-primary hover:bg-primary-hover shadow-soft transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="truncate">{retryStatus || 'Verifying Session...'}</span>
                </>
              ) : (
                <span>Continue to Exam</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
