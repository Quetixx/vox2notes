'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, History, Trash2 } from 'lucide-react';
import { useAppStore } from '@/store';
import { useAudioRecorder } from '@/hooks/useAudioRecorder';
import { useHotkey, formatShortcut } from '@/hooks/useHotkey';
import { transcribeAudio, enrichTranscript, copyToClipboard, showNotification } from '@/lib/api';
import { VoiceVisualizer, RecordingPulse } from '@/components/VoiceVisualizer';
import { ModeSelector } from '@/components/ModeSelector';
import { ResultPanel } from '@/components/ResultPanel';
import { SettingsModal } from '@/components/SettingsModal';
import clsx from 'clsx';

export default function Home() {
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  const {
    state,
    setState,
    enrichmentMode,
    setTranscript,
    setEnrichedContent,
    settings,
    history,
    addToHistory,
    clearHistory,
    error,
    setError,
    reset,
  } = useAppStore();

  const {
    isRecording,
    duration,
    startRecording,
    stopRecording,
    audioLevel,
  } = useAudioRecorder();

  // Format duration as MM:SS
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Process the recording
  const processRecording = useCallback(async (audioBlob: Blob) => {
    try {
      // Check for API key
      if (!settings.openaiApiKey) {
        setError('Bitte konfiguriere deinen OpenAI API Key in den Einstellungen.');
        setState('error');
        return;
      }

      // Transcribe
      setState('transcribing');
      const transcriptText = await transcribeAudio(
        audioBlob, 
        settings.openaiApiKey,
        settings.language
      );
      
      if (!transcriptText.trim()) {
        setError('Keine Sprache erkannt. Bitte versuche es erneut.');
        setState('error');
        return;
      }
      
      setTranscript(transcriptText);

      // Enrich
      setState('enriching');
      const enriched = await enrichTranscript(
        transcriptText,
        enrichmentMode,
        settings.openaiApiKey,
        settings.customSystemPrompt
      );
      setEnrichedContent(enriched);

      // Auto-copy if enabled
      if (settings.autoClipboard) {
        await copyToClipboard(enriched);
        showNotification('Vox2Notes', 'Ergebnis in Zwischenablage kopiert');
      }

      // Save to history
      addToHistory({
        id: Date.now().toString(),
        timestamp: new Date(),
        transcript: transcriptText,
        enrichedContent: enriched,
        mode: enrichmentMode,
      });

      setState('complete');
    } catch (err) {
      console.error('Processing error:', err);
      setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten');
      setState('error');
    }
  }, [settings, enrichmentMode, setTranscript, setEnrichedContent, setState, setError, addToHistory]);

  // Toggle recording
  const toggleRecording = useCallback(async () => {
    if (isRecording) {
      const audioBlob = await stopRecording();
      if (audioBlob) {
        await processRecording(audioBlob);
      }
    } else {
      reset();
      setError(null);
      try {
        await startRecording();
        setState('recording');
      } catch (err) {
        setError('Mikrofon-Zugriff verweigert. Bitte erlaube den Zugriff in den Systemeinstellungen.');
        setState('error');
      }
    }
  }, [isRecording, startRecording, stopRecording, processRecording, reset, setState, setError]);

  // Register global hotkey
  useHotkey(settings.hotkey, toggleRecording);

  return (
    <main className="h-screen flex flex-col noise-bg gradient-mesh">
      {/* Title Bar */}
      <div className="titlebar h-12 flex items-center justify-between px-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-ember" />
          <span className="text-sm font-medium text-frost/80">Vox2Notes</span>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className={clsx(
              'p-2 rounded-lg transition-colors',
              showHistory ? 'bg-ember/20 text-ember' : 'hover:bg-white/5 text-mist'
            )}
          >
            <History size={18} />
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-lg hover:bg-white/5 text-mist transition-colors"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Controls */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 gap-8 overflow-y-auto">
          {/* Recording Button */}
          <motion.button
            onClick={toggleRecording}
            disabled={state === 'transcribing' || state === 'enriching'}
            className="relative focus:outline-none"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <RecordingPulse isActive={isRecording} />
            
            {/* Status text */}
            <AnimatePresence mode="wait">
              <motion.div
                key={isRecording ? 'recording' : 'idle'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap"
              >
                {isRecording ? (
                  <div className="flex items-center gap-2 text-ember">
                    <span className="text-2xl font-mono font-bold">{formatDuration(duration)}</span>
                    <span className="text-sm text-mist">Aufnahme läuft...</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-sm text-mist">
                      {state === 'idle' ? 'Klicken oder' : 'Bereit'}
                    </span>
                    {state === 'idle' && (
                      <kbd className="px-2 py-1 rounded bg-obsidian border border-white/10 text-xs text-ember font-mono">
                        {formatShortcut(settings.hotkey)}
                      </kbd>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.button>

          {/* Voice Visualizer */}
          <div className="h-16 w-full max-w-md">
            <VoiceVisualizer isActive={isRecording} audioLevel={audioLevel} />
          </div>

          {/* Mode Selector */}
          <div className="w-full max-w-md">
            <ModeSelector />
          </div>

          {/* Error Display */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full max-w-md p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result Panel */}
          <div className="w-full max-w-md">
            <ResultPanel />
          </div>
        </div>

        {/* Right Panel - History (Collapsible) */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="border-l border-white/5 overflow-hidden"
            >
              <div className="w-80 h-full flex flex-col">
                <div className="p-4 border-b border-white/5 flex items-center justify-between">
                  <h3 className="font-medium text-frost">Verlauf</h3>
                  {history.length > 0 && (
                    <button
                      onClick={clearHistory}
                      className="p-1.5 rounded-lg hover:bg-white/5 text-mist transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {history.length === 0 ? (
                    <div className="text-center text-mist/60 text-sm py-8">
                      Noch keine Einträge
                    </div>
                  ) : (
                    history.map((entry) => (
                      <motion.div
                        key={entry.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-3 rounded-xl bg-slate-dark/30 border border-white/5 hover:border-white/10 transition-colors cursor-pointer"
                        onClick={async () => {
                          await copyToClipboard(entry.enrichedContent);
                          showNotification('Kopiert', 'Eintrag in Zwischenablage kopiert');
                        }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-ember font-medium capitalize">
                            {entry.mode}
                          </span>
                          <span className="text-xs text-mist/60">
                            {new Date(entry.timestamp).toLocaleTimeString('de-DE', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                        <p className="text-sm text-mist line-clamp-2">
                          {entry.transcript}
                        </p>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Settings Modal */}
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </main>
  );
}
