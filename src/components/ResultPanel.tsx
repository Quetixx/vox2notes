'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '@/store';
import { copyToClipboard } from '@/lib/api';
import clsx from 'clsx';

export function ResultPanel() {
  const { transcript, enrichedContent, state } = useAppStore();
  const [copied, setCopied] = useState<'transcript' | 'enriched' | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);

  const handleCopy = async (text: string, type: 'transcript' | 'enriched') => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  const isLoading = state === 'transcribing' || state === 'enriching';
  const hasContent = transcript || enrichedContent;

  if (!hasContent && !isLoading) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full space-y-4"
    >
      {/* Enriched Content */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div 
              className={clsx(
                'w-2 h-2 rounded-full',
                state === 'enriching' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
              )}
            />
            <span className="text-sm font-medium text-frost">
              {state === 'enriching' ? 'Verarbeite...' : 'Ergebnis'}
            </span>
          </div>
          
          {enrichedContent && (
            <motion.button
              onClick={() => handleCopy(enrichedContent, 'enriched')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ember/20 text-ember hover:bg-ember/30 transition-colors text-sm"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {copied === 'enriched' ? (
                <>
                  <Check size={14} />
                  <span>Kopiert!</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>Kopieren</span>
                </>
              )}
            </motion.button>
          )}
        </div>
        
        <div className="p-4 max-h-64 overflow-y-auto">
          <AnimatePresence mode="wait">
            {state === 'enriching' ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-3"
              >
                <RefreshCw className="w-5 h-5 text-ember animate-spin" />
                <span className="text-mist">KI verarbeitet Transkription...</span>
              </motion.div>
            ) : enrichedContent ? (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="prose prose-invert prose-sm max-w-none"
              >
                <pre className="whitespace-pre-wrap font-sans text-frost/90 leading-relaxed">
                  {enrichedContent}
                </pre>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* Original Transcript (Collapsible) */}
      {transcript && (
        <div className="glass rounded-2xl overflow-hidden">
          <button
            onClick={() => setShowTranscript(!showTranscript)}
            className="w-full p-3 flex items-center justify-between hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div 
                className={clsx(
                  'w-2 h-2 rounded-full',
                  state === 'transcribing' ? 'bg-amber-400 animate-pulse' : 'bg-blue-400'
                )}
              />
              <span className="text-sm font-medium text-mist">
                Original Transkription
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              {showTranscript && transcript && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopy(transcript, 'transcript');
                  }}
                  className="flex items-center gap-1 px-2 py-1 rounded-md bg-slate-dark/50 text-mist/80 hover:text-frost transition-colors text-xs"
                >
                  {copied === 'transcript' ? <Check size={12} /> : <Copy size={12} />}
                </motion.button>
              )}
              {showTranscript ? (
                <ChevronUp size={16} className="text-mist" />
              ) : (
                <ChevronDown size={16} className="text-mist" />
              )}
            </div>
          </button>
          
          <AnimatePresence>
            {showTranscript && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="p-4 pt-0 max-h-32 overflow-y-auto">
                  <p className="text-sm text-mist/80 leading-relaxed">
                    {transcript}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
