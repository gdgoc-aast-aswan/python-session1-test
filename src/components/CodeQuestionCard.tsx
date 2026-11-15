import React, { useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { pythonPaletteTheme } from '../styles/editorTheme';
import { PythonStatusBadge } from './PythonStatusBadge';
import { CodeQuestion, CodeAnswerSubmission } from '../types/exam';
import {
  Play,
  RotateCcw,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Terminal,
  HelpCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface CodeQuestionCardProps {
  question: CodeQuestion;
  questionNumber: number;
  totalQuestions: number;
  submission: CodeAnswerSubmission;
  onCodeChange: (newCode: string) => void;
  onRunCode: () => void;
  isRunning?: boolean;
}

export const CodeQuestionCard: React.FC<CodeQuestionCardProps> = ({
  question,
  questionNumber,
  totalQuestions,
  submission,
  onCodeChange,
  onRunCode,
  isRunning = false,
}) => {
  const [showHint, setShowHint] = useState(false);

  const code = submission?.code ?? question.starter;
  const output = submission?.output ?? '';
  const error = submission?.error ?? '';
  const hasRun = output !== '' || error !== '';

  const isOutputMatching =
    hasRun &&
    !error &&
    output.trim().replace(/\r\n/g, '\n') === question.expectedOutput.trim().replace(/\r\n/g, '\n');

  const handleReset = () => {
    if (window.confirm('Reset code back to the starter template?')) {
      onCodeChange(question.starter);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-dark-gray-12 shadow-soft p-5 sm:p-8 space-y-6">
      {/* Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-gray-8 pb-4">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-light-blue-15 text-primary text-xs font-bold uppercase tracking-wider">
            Coding Task {questionNumber} of {totalQuestions}
          </span>
          <span className="text-xs font-semibold text-dark-gray-60">• 1 Point</span>
        </div>

        <h3 className="text-xs font-bold text-dark-blue bg-white border border-dark-gray-12 px-3 py-1 rounded-md">
          {question.title}
        </h3>
      </div>

      {/* Scenario & Task Description */}
      <div className="space-y-3">
        <div className="p-3.5 rounded-xl bg-light-blue-10 border border-light-blue-20 text-xs sm:text-sm text-dark-gray leading-relaxed">
          <span className="font-bold text-dark-blue block mb-1">Scenario:</span>
          {question.scenario}
        </div>

        <div className="p-3.5 rounded-xl bg-white border border-dark-gray-12 text-xs sm:text-sm text-dark-gray leading-relaxed">
          <span className="font-bold text-primary block mb-1">Task:</span>
          {question.task}
        </div>
      </div>

      {/* Expected Output Card */}
      <div className="rounded-xl border border-dark-gray-12 bg-white overflow-hidden">
        <div className="px-3.5 py-1.5 bg-dark-gray-8 text-[11px] font-bold uppercase tracking-wider text-dark-blue flex items-center justify-between">
          <span>Expected Output</span>
          <span className="text-dark-gray-55 font-mono text-[10px]">Exact match required</span>
        </div>
        <div className="p-3 bg-light-blue-10">
          <pre className="font-mono text-xs sm:text-sm text-dark-gray font-semibold whitespace-pre">
            {question.expectedOutput}
          </pre>
        </div>
      </div>

      {/* Collapsible Hint */}
      {question.hint && (
        <div className="rounded-xl border border-yellow-light bg-yellow-tint overflow-hidden">
          <button
            type="button"
            onClick={() => setShowHint(!showHint)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-left text-xs font-bold text-dark-blue hover:bg-yellow-light transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-yellow" />
              <span>{showHint ? 'Hide Hint' : 'Need a Hint? Click to reveal'}</span>
            </span>
            {showHint ? (
              <ChevronUp className="w-4 h-4 text-dark-gray-60" />
            ) : (
              <ChevronDown className="w-4 h-4 text-dark-gray-60" />
            )}
          </button>
          {showHint && (
            <div className="px-4 py-3 border-t border-yellow-light text-xs sm:text-sm text-dark-gray leading-relaxed">
              {question.hint}
            </div>
          )}
        </div>
      )}

      {/* Code Editor Header */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-dark-blue flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-primary" /> Python Solution Editor
            </label>
            <PythonStatusBadge />
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-dark-gray-60 hover:text-red transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset to Starter</span>
          </button>
        </div>

        {/* CodeMirror 6 Editor with Custom GDG Theme */}
        <div className="shadow-soft rounded-xl overflow-hidden border border-dark-gray-12">
          <CodeMirror
            value={code}
            height="180px"
            minHeight="140px"
            extensions={[python(), pythonPaletteTheme]}
            onChange={(val) => onCodeChange(val)}
            basicSetup={{
              lineNumbers: true,
              highlightActiveLine: true,
              tabSize: 4,
              bracketMatching: true,
              closeBrackets: true,
              autocompletion: false,
              foldGutter: false,
            }}
          />
        </div>
      </div>

      {/* Run Action Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onRunCode}
          disabled={isRunning}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-green hover:bg-green shadow-soft transition-all transform active:scale-95 disabled:opacity-60 cursor-pointer"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Executing Python...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Run Code</span>
            </>
          )}
        </button>

        <span className="text-[11px] text-dark-gray-60">
          Runs locally via Pyodide in browser
        </span>
      </div>

      {/* Output / Console Panel */}
      <div className="rounded-xl border border-dark-gray-12 bg-white overflow-hidden shadow-soft">
        <div className="px-3.5 py-1.5 bg-dark-gray-8 border-b border-dark-gray-12 flex items-center justify-between text-xs font-bold text-dark-blue">
          <span className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-primary" /> Execution Output
          </span>

          {hasRun && (
            <div>
              {error ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red bg-red-light px-2 py-0.5 rounded-md">
                  <XCircle className="w-3 h-3" /> Error
                </span>
              ) : isOutputMatching ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-green bg-green-light px-2 py-0.5 rounded-md">
                  <CheckCircle2 className="w-3 h-3" /> Matches expected output
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-yellow bg-yellow-light px-2 py-0.5 rounded-md">
                  Output does not match yet
                </span>
              )}
            </div>
          )}
        </div>

        <div className="p-3.5 bg-light-blue-10 min-h-[70px] max-h-[160px] overflow-y-auto">
          {!hasRun ? (
            <p className="text-xs text-dark-gray-40 italic">
              Click &quot;Run Code&quot; to execute your Python script and see its printed output here.
            </p>
          ) : error ? (
            <pre className="font-mono text-xs text-red whitespace-pre-wrap leading-relaxed">
              {error}
            </pre>
          ) : (
            <pre className="font-mono text-xs text-dark-gray whitespace-pre-wrap leading-relaxed">
              {output || '<No output printed>'}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
