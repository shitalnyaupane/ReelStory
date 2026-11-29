import React from 'react';
import type { TemplatePreset } from '@reelstory/ui-tokens';

interface TemplateCardProps {
  template: TemplatePreset;
  isSelected?: boolean;
  onSelect: (template: TemplatePreset) => void;
}

export function TemplateCard({ template, isSelected, onSelect }: TemplateCardProps) {
  return (
    <div
      onClick={() => onSelect(template)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(template);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Select ${template.name} template for ${template.bestFor}`}
      className={`group relative min-h-[190px] rounded-md p-5 flex flex-col justify-between border cursor-pointer select-none transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-accent hover:-translate-y-1 ${
        isSelected
          ? 'border-accent shadow-accent'
          : 'border-line hover:border-accent'
      }`}
      style={{ backgroundColor: template.bg }}
    >
      {/* Palette dots top left */}
      <div className="flex items-center gap-1.5" aria-hidden="true">
        <span
          className="w-3 h-3 rounded-full border border-white/20"
          style={{ backgroundColor: template.bg }}
        />
        <span
          className="w-3 h-3 rounded-full border border-black/10"
          style={{ backgroundColor: template.accent }}
        />
        <span
          className="w-3 h-3 rounded-full border border-black/10"
          style={{ backgroundColor: template.text }}
        />
      </div>

      {/* Decorative subtle ratio marker */}
      <div className="absolute top-4 right-4 font-mono text-[10px] tracking-wider text-muted/60 uppercase">
        9:16
      </div>

      {/* Name and one-line use case bottom left */}
      <div className="flex flex-col gap-1">
        <h4
          className="font-display font-semibold text-2xl tracking-tight transition-colors group-hover:opacity-95"
          style={{ color: template.text }}
        >
          {template.name}
        </h4>
        <p className="text-xs font-body font-normal opacity-70" style={{ color: template.text }}>
          {template.bestFor}
        </p>
      </div>
    </div>
  );
}
