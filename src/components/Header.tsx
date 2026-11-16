import React from 'react';
import { StudentSession } from '../types/exam';

interface HeaderProps {
  session?: StudentSession | null;
}

export const Header: React.FC<HeaderProps> = ({ session }) => {
  const baseUrl = import.meta.env.BASE_URL || './';
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-dark-gray-8 shadow-soft">
      <div className="max-w-5xl mx-auto px-4 py-3 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={`${cleanBase}Favicon.jpeg`}
            alt="GDGoC AAST Aswan Logo"
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border border-dark-gray-12 shadow-soft"
          />
          <div>
            <span className="block text-xs font-semibold tracking-wider uppercase text-primary">
              GDGoC AAST Aswan • Data Science
            </span>
            <h1 className="text-base sm:text-lg font-bold text-dark-blue tracking-tight leading-tight">
              Python From Zero — Session 1
            </h1>
          </div>
        </div>

        {session && (
          <div className="flex items-center gap-2 bg-light-blue-15 px-3 py-1.5 rounded-full border border-light-blue-30">
            <span className="w-2 h-2 rounded-full bg-green animate-pulse" />
            <div className="text-right">
              <p className="text-xs font-semibold text-dark-blue truncate max-w-[120px] sm:max-w-[200px]">
                {session.name}
              </p>
              <p className="text-[10px] text-dark-gray-60 font-mono">
                ID: {session.id}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Signature Google 4-Color Accent Bar */}
      <div className="w-full flex h-1">
        <div className="flex-1 bg-primary" />
        <div className="flex-1 bg-red" />
        <div className="flex-1 bg-yellow" />
        <div className="flex-1 bg-green" />
      </div>
    </header>
  );
};
