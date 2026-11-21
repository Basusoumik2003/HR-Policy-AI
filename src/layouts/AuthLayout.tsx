import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-dvh bg-[#F5F8EF] grid grid-rows-[auto_1fr]">
      <header className="w-full border-b border-[#E3E9DD] bg-[#F5F8EF]">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5 md:gap-4">
          <Link to="/" className="justify-self-start focus-visible:rounded-lg" aria-label="Return to HR Clause home">
            <BrandLogo subtitle="Enterprise HR Policy Assistant" />
          </Link>
          <div className="justify-self-start md:justify-self-end flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#5E5E61] hover:text-[#08482D] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Link>
            <span className="inline-flex items-center text-xs font-medium text-[#08482D] bg-[#DAE7C7] px-3 py-1 rounded-full whitespace-nowrap">
              Frontend Interactive Demo
            </span>
          </div>
        </div>
      </header>
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 grid place-items-center page-content">
        <Outlet />
      </main>
    </div>
  );
};
