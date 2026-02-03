'use client';

import { motion } from 'framer-motion';
import { 
  FileText, 
  AlignLeft, 
  CheckSquare, 
  Mail, 
  Languages, 
  Sparkles 
} from 'lucide-react';
import { EnrichmentMode, useAppStore } from '@/store';
import clsx from 'clsx';

const modes: { id: EnrichmentMode; label: string; icon: React.ElementType; description: string }[] = [
  { id: 'notes', label: 'Notizen', icon: FileText, description: 'Strukturierte Notizen' },
  { id: 'summary', label: 'Zusammenfassung', icon: AlignLeft, description: 'Kompakte Übersicht' },
  { id: 'action', label: 'Aufgaben', icon: CheckSquare, description: 'Extrahierte Tasks' },
  { id: 'email', label: 'E-Mail', icon: Mail, description: 'Professioneller Entwurf' },
  { id: 'translate', label: 'Übersetzen', icon: Languages, description: 'DE ↔ EN' },
  { id: 'refine', label: 'Verfeinern', icon: Sparkles, description: 'Grammatik & Stil' },
];

export function ModeSelector() {
  const { enrichmentMode, setEnrichmentMode, state } = useAppStore();
  const isDisabled = state !== 'idle' && state !== 'complete' && state !== 'error';

  return (
    <div className="w-full">
      <div className="text-xs text-mist/60 uppercase tracking-wider mb-3 font-medium">
        Enrichment Modus
      </div>
      <div className="grid grid-cols-3 gap-2">
        {modes.map((mode) => {
          const Icon = mode.icon;
          const isSelected = enrichmentMode === mode.id;
          
          return (
            <motion.button
              key={mode.id}
              onClick={() => !isDisabled && setEnrichmentMode(mode.id)}
              disabled={isDisabled}
              className={clsx(
                'relative p-3 rounded-xl border transition-all duration-200',
                'flex flex-col items-center gap-2 text-center',
                isSelected
                  ? 'border-ember bg-ember/10 text-frost'
                  : 'border-slate-dark/50 bg-slate-dark/30 text-mist hover:border-mist/30 hover:bg-slate-dark/50',
                isDisabled && 'opacity-50 cursor-not-allowed'
              )}
              whileHover={!isDisabled ? { scale: 1.02 } : undefined}
              whileTap={!isDisabled ? { scale: 0.98 } : undefined}
            >
              {isSelected && (
                <motion.div
                  layoutId="mode-indicator"
                  className="absolute inset-0 rounded-xl border-2 border-ember"
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              )}
              <Icon 
                size={20} 
                className={clsx(
                  'transition-colors',
                  isSelected ? 'text-ember' : 'text-mist'
                )}
              />
              <div>
                <div className="text-sm font-medium">{mode.label}</div>
                <div className="text-[10px] text-mist/60 mt-0.5">{mode.description}</div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
