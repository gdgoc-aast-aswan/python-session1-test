import React, { useState, useEffect } from 'react';
import { pyodideManager, PyodideStatus } from '../services/pyodide';
import { Loader2, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export const PythonStatusBadge: React.FC = () => {
  const [status, setStatus] = useState<PyodideStatus>(pyodideManager.getStatus());

  useEffect(() => {
    const unsubscribe = pyodideManager.subscribe((newStatus) => {
      setStatus(newStatus);
    });
    return unsubscribe;
  }, []);

  const handleRetry = () => {
    pyodideManager.retry();
  };

  if (status === 'ready') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-light border border-green-light text-[11px] font-semibold text-green shadow-soft">
        <span className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
        <span>Python is ready</span>
      </div>
    );
  }

  if (status === 'loading' || status === 'uninitialized') {
    return (
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-light-blue-15 border border-light-blue-30 text-[11px] font-medium text-dark-gray-60">
        <Loader2 className="w-3 h-3 animate-spin text-primary" />
        <span>Python is loading...</span>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-light border border-red text-[11px] font-semibold text-red">
        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
        <span>Could not load Python</span>
        <button
          type="button"
          onClick={handleRetry}
          className="ml-1 inline-flex items-center gap-1 text-[10px] font-bold underline hover:opacity-80 cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return null;
};
