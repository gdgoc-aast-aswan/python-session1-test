import React from 'react';
import { BookOpen, Code2, Award, Clock, ShieldAlert, ArrowRight } from 'lucide-react';
import { ExamMeta } from '../types/exam';

interface WelcomeViewProps {
  meta: ExamMeta;
  onStartClick: () => void;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({ meta, onStartClick }) => {
  const baseUrl = import.meta.env.BASE_URL || './';
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';

  return (
    <div className="relative overflow-hidden min-h-[calc(100vh-70px)] py-8 px-4 sm:px-6 flex flex-col items-center justify-center">
      {/* Decorative Light-Blue Dots as required by visual style */}
      <div className="absolute top-10 left-8 w-4 h-4 rounded-full bg-light-blue-30 pointer-events-none" />
      <div className="absolute top-28 left-1/4 w-2 h-2 rounded-full bg-light-blue pointer-events-none" />
      <div className="absolute top-16 right-12 w-6 h-6 rounded-full bg-light-blue-20 pointer-events-none" />
      <div className="absolute bottom-20 left-12 w-5 h-5 rounded-full bg-light-blue-20 pointer-events-none" />
      <div className="absolute bottom-32 right-1/4 w-3 h-3 rounded-full bg-light-blue-30 pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-4 h-4 rounded-full bg-light-blue-15 pointer-events-none" />

      <div className="max-w-2xl w-full bg-white rounded-2xl border border-dark-gray-12 shadow-soft-md p-6 sm:p-10 relative z-10">
        {/* Logo and Event Branding */}
        <div className="text-center mb-8">
          <div className="inline-block relative mb-4">
            <img
              src={`${cleanBase}logo.png`}
              alt="GDGoC AAST Aswan"
              className="w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-full object-cover border-2 border-light-blue shadow-soft"
            />
            <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-green border-2 border-white" />
          </div>

          <div className="inline-block px-3 py-1 rounded-full bg-light-blue-15 border border-light-blue-30 text-xs font-semibold uppercase tracking-wider text-primary mb-2">
            {meta.event}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-dark-blue tracking-tight">
            {meta.title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-dark-gray-75 font-normal">
            Welcome! Test your foundational Python skills through interactive trace questions and live coding challenges.
          </p>
        </div>

        {/* Instructions Grid */}
        <div className="bg-light-blue-10 rounded-xl p-5 border border-light-blue-20 mb-8">
          <h2 className="text-sm font-bold uppercase tracking-wider text-dark-blue mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary" /> Exam Instructions & Overview
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-dark-gray-8">
              <div className="p-2 rounded-md bg-light-blue-15 text-primary">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-dark-blue">15 Multiple Choice</p>
                <p className="text-xs text-dark-gray-60">Trace execution, types, and logic</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-dark-gray-8">
              <div className="p-2 rounded-md bg-light-blue-15 text-primary">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-dark-blue">5 Coding Questions</p>
                <p className="text-xs text-dark-gray-60">Real browser Python environment</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-dark-gray-8">
              <div className="p-2 rounded-md bg-light-blue-15 text-green">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-dark-blue">{meta.totalPoints} Points Total</p>
                <p className="text-xs text-dark-gray-60">{meta.pointsPerQuestion} point for each question</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-dark-gray-8">
              <div className="p-2 rounded-md bg-light-blue-15 text-yellow">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-dark-blue">No Time Limit</p>
                <p className="text-xs text-dark-gray-60">Take your time and verify output</p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-light-blue-20 flex items-center gap-2.5 text-xs text-dark-gray-75">
            <ShieldAlert className="w-4 h-4 text-primary flex-shrink-0" />
            <span>
              <strong>One attempt per Registration ID:</strong> Each ID can only submit once. Your progress is saved automatically if you refresh.
            </span>
          </div>
        </div>

        {/* CTA Button */}
        <div className="text-center">
          <button
            onClick={onStartClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-white bg-primary hover:bg-primary-hover shadow-soft transition-all transform active:scale-[0.99] text-base"
          >
            <span>Start Exam</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
