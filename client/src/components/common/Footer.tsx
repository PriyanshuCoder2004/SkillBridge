import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-brand-border/60 bg-brand-surface py-8 text-xs text-brand-slateText mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-teal" />
          <span>SkillBridge Modular Architecture — Institutional Single-Campus Node</span>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <span className="flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-brand-cobalt" />
            Advisory Placement-Readiness (Non-binding diagnostic)
          </span>
          <span>•</span>
          <span>Role-Based Institutional Access Control</span>
        </div>

        <div>
          <span>© {new Date().getFullYear()} SkillBridge Portal. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};
