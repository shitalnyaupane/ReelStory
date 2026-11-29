'use client';

import React, { useState, useEffect } from 'react';
import {
  Film,
  Sparkles,
  LayoutGrid,
  FolderClosed,
  Settings,
  Sun,
  Moon,
  Clapperboard,
} from 'lucide-react';

interface SidebarRailProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function SidebarRail({ activeTab, onTabChange }: SidebarRailProps) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const navItems = [
    { id: 'home', label: 'Studio Home', icon: Clapperboard },
    { id: 'movies', label: 'Film Library', icon: Film },
    { id: 'create', label: 'Story Studio', icon: Sparkles },
    { id: 'templates', label: 'Template Gallery', icon: LayoutGrid },
    { id: 'projects', label: 'Saved Stories', icon: FolderClosed },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className="fixed left-0 top-0 bottom-0 w-[76px] bg-bg border-r border-line flex flex-col items-center py-6 z-40 select-none"
      aria-label="Application navigation"
    >
      {/* Brand logo mark */}
      <div className="mb-8 flex items-center justify-center">
        <div
          className="w-10 h-10 rounded-sm bg-surface border border-line flex items-center justify-center shadow-level0"
          title="ReelStory"
        >
          <span className="font-display font-bold text-xl text-accent tracking-tighter">
            R
          </span>
        </div>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 w-full flex flex-col items-center gap-3" aria-label="Primary">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`relative w-12 h-12 rounded-sm flex items-center justify-center transition-all duration-200 group focus-visible:outline-2 focus-visible:outline-accent ${
                isActive
                  ? 'bg-surface text-accent'
                  : 'text-muted hover:text-text hover:bg-surface/50'
              }`}
              title={item.label}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              {/* 3px accent bar on left edge for active nav */}
              {isActive && (
                <span
                  className="absolute left-[-14px] top-2 bottom-2 w-[3px] bg-accent rounded-r"
                  aria-hidden="true"
                />
              )}
              <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />

              {/* Tooltip on hover */}
              <span className="sr-only">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Theme toggle at bottom */}
      <div className="pt-4 border-t border-line/60 w-full flex flex-col items-center">
        <button
          onClick={toggleTheme}
          className="w-11 h-11 rounded-sm text-muted hover:text-text hover:bg-surface flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-accent"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 transition-transform duration-200 hover:rotate-45" />
          ) : (
            <Moon className="w-5 h-5 transition-transform duration-200 hover:-rotate-12" />
          )}
        </button>
      </div>
    </aside>
  );
}
