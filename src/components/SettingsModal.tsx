'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Key, Keyboard, Volume2, Clipboard, AlertCircle, FileText, MessageSquare } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAppStore, EnrichmentMode, Settings } from '@/store';
import { formatShortcut } from '@/hooks/useHotkey';
import clsx from 'clsx';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const enrichmentModes: { id: EnrichmentMode; label: string }[] = [
  { id: 'notes', label: 'Notizen' },
  { id: 'summary', label: 'Zusammenfassung' },
  { id: 'action', label: 'Aufgaben' },
  { id: 'email', label: 'E-Mail' },
  { id: 'translate', label: 'Übersetzen' },
  { id: 'refine', label: 'Verfeinern' },
];

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, updateSettings } = useAppStore();
  
  const [localSettings, setLocalSettings] = useState<Settings>(settings);
  const [showApiKey, setShowApiKey] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLocalSettings(settings);
      setHasChanges(false);
      setShowApiKey(false);
    }
  }, [isOpen, settings]);

  useEffect(() => {
    const changed = JSON.stringify(localSettings) !== JSON.stringify(settings);
    setHasChanges(changed);
  }, [localSettings, settings]);

  const handleChange = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    updateSettings(localSettings);
    onClose();
  };

  const handleCancel = () => {
    setLocalSettings(settings);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCancel}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />
          
          {/* Modal Container - Zentriert mit Flexbox */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={handleCancel}
          >
            {/* Modal Box */}
            <div 
              className="w-full max-w-lg max-h-[85vh] glass rounded-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="p-4 border-b border-white/5 flex items-center justify-between flex-shrink-0">
                <h2 className="text-lg font-semibold text-frost">Einstellungen</h2>
                <button
                  onClick={handleCancel}
                  className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <X size={20} className="text-mist" />
                </button>
              </div>
              
              {/* Content - Scrollbar */}
              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* API Key Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-frost flex items-center gap-2">
                    <Key size={16} className="text-ember" />
                    API Schlüssel
                  </h3>
                  
                  <div className="space-y-2">
                    <label className="text-xs text-mist/80">OpenAI API Key</label>
                    <div className="relative">
                      <input
                        type={showApiKey ? 'text' : 'password'}
                        value={localSettings.openaiApiKey}
                        onChange={(e) => handleChange('openaiApiKey', e.target.value)}
                        placeholder="sk-..."
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-dark/50 border border-white/5 text-frost placeholder:text-mist/40 focus:border-ember focus:outline-none transition-colors font-mono text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-mist/60 hover:text-mist transition-colors text-xs"
                      >
                        {showApiKey ? 'Verbergen' : 'Zeigen'}
                      </button>
                    </div>
                    <p className="text-xs text-mist/50">
                      Wird für Transkription (Whisper) und Verarbeitung (GPT-4) verwendet.
                      <a 
                        href="https://platform.openai.com/api-keys" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-ember hover:underline ml-1"
                      >
                        Key erstellen →
                      </a>
                    </p>
                  </div>

                  {!localSettings.openaiApiKey && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                      <AlertCircle size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-200/80">
                        Ein OpenAI API Key wird benötigt, um die App zu nutzen.
                      </p>
                    </div>
                  )}
                </div>

                {/* Default Enrichment Mode */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-frost flex items-center gap-2">
                    <FileText size={16} className="text-ember" />
                    Standard-Modus
                  </h3>
                  
                  <div className="space-y-2">
                    <label className="text-xs text-mist/80">Standard Enrichment-Modus</label>
                    <select
                      value={localSettings.defaultEnrichmentMode}
                      onChange={(e) => handleChange('defaultEnrichmentMode', e.target.value as EnrichmentMode)}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-dark/50 border border-white/5 text-frost focus:border-ember focus:outline-none transition-colors"
                    >
                      {enrichmentModes.map(mode => (
                        <option key={mode.id} value={mode.id}>{mode.label}</option>
                      ))}
                    </select>
                    <p className="text-xs text-mist/50">
                      Dieser Modus wird beim Start der App vorausgewählt.
                    </p>
                  </div>
                </div>

                {/* Custom System Prompt */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-frost flex items-center gap-2">
                    <MessageSquare size={16} className="text-ember" />
                    Eigener Prompt
                  </h3>
                  
                  <div className="space-y-2">
                    <label className="text-xs text-mist/80">Zusätzliche Anweisungen für die KI</label>
                    <textarea
                      value={localSettings.customSystemPrompt}
                      onChange={(e) => handleChange('customSystemPrompt', e.target.value)}
                      placeholder="z.B. 'Verwende immer formelle Sprache' oder 'Füge am Ende immer eine Zusammenfassung hinzu'"
                      rows={4}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-dark/50 border border-white/5 text-frost placeholder:text-mist/40 focus:border-ember focus:outline-none transition-colors text-sm resize-none"
                    />
                    <p className="text-xs text-mist/50">
                      Diese Anweisungen werden zu jedem Enrichment-Modus hinzugefügt.
                    </p>
                  </div>
                </div>
                
                {/* Hotkey Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-frost flex items-center gap-2">
                    <Keyboard size={16} className="text-ember" />
                    Tastenkürzel
                  </h3>
                  
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-dark/30 border border-white/5">
                    <div>
                      <div className="text-sm text-frost">Aufnahme starten/stoppen</div>
                      <div className="text-xs text-mist/60 mt-0.5">Globaler Hotkey</div>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg bg-obsidian border border-white/10 font-mono text-sm text-ember">
                      {formatShortcut(localSettings.hotkey)}
                    </div>
                  </div>
                </div>
                
                {/* Preferences Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-frost flex items-center gap-2">
                    <Volume2 size={16} className="text-ember" />
                    Präferenzen
                  </h3>
                  
                  {/* Auto clipboard */}
                  <label className="flex items-center justify-between p-3 rounded-xl bg-slate-dark/30 border border-white/5 cursor-pointer hover:bg-slate-dark/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <Clipboard size={18} className="text-mist" />
                      <div>
                        <div className="text-sm text-frost">Auto-Kopieren</div>
                        <div className="text-xs text-mist/60 mt-0.5">
                          Ergebnis automatisch in Zwischenablage kopieren
                        </div>
                      </div>
                    </div>
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={localSettings.autoClipboard}
                        onChange={(e) => handleChange('autoClipboard', e.target.checked)}
                        className="sr-only"
                      />
                      <div 
                        className={clsx(
                          'w-10 h-6 rounded-full transition-colors',
                          localSettings.autoClipboard ? 'bg-ember' : 'bg-slate-dark'
                        )}
                      >
                        <div 
                          className={clsx(
                            'w-4 h-4 rounded-full bg-frost absolute top-1 transition-transform',
                            localSettings.autoClipboard ? 'translate-x-5' : 'translate-x-1'
                          )}
                        />
                      </div>
                    </div>
                  </label>
                  
                  {/* Sound effects */}
                  <label className="flex items-center justify-between p-3 rounded-xl bg-slate-dark/30 border border-white/5 cursor-pointer hover:bg-slate-dark/40 transition-colors">
                    <div className="flex items-center gap-3">
                      <Volume2 size={18} className="text-mist" />
                      <div>
                        <div className="text-sm text-frost">Sound-Effekte</div>
                        <div className="text-xs text-mist/60 mt-0.5">
                          Audio-Feedback bei Start/Stop
                        </div>
                      </div>
                    </div>
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={localSettings.soundEnabled}
                        onChange={(e) => handleChange('soundEnabled', e.target.checked)}
                        className="sr-only"
                      />
                      <div 
                        className={clsx(
                          'w-10 h-6 rounded-full transition-colors',
                          localSettings.soundEnabled ? 'bg-ember' : 'bg-slate-dark'
                        )}
                      >
                        <div 
                          className={clsx(
                            'w-4 h-4 rounded-full bg-frost absolute top-1 transition-transform',
                            localSettings.soundEnabled ? 'translate-x-5' : 'translate-x-1'
                          )}
                        />
                      </div>
                    </div>
                  </label>
                </div>
                
                {/* Language Selection */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-frost">Sprache</h3>
                  <select
                    value={localSettings.language}
                    onChange={(e) => handleChange('language', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-dark/50 border border-white/5 text-frost focus:border-ember focus:outline-none transition-colors"
                  >
                    <option value="auto">Automatisch erkennen</option>
                    <option value="de">Deutsch</option>
                    <option value="en">Englisch</option>
                    <option value="fr">Französisch</option>
                    <option value="es">Spanisch</option>
                    <option value="it">Italienisch</option>
                  </select>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-white/10 flex items-center justify-end gap-3 flex-shrink-0 bg-obsidian/80">
                <button
                  onClick={handleCancel}
                  className="px-5 py-2.5 rounded-xl bg-slate-dark border border-white/10 text-mist hover:bg-slate-dark/70 hover:text-frost transition-colors text-sm font-medium"
                >
                  Abbrechen
                </button>
                <button
                  onClick={handleSave}
                  disabled={!hasChanges}
                  className={clsx(
                    'px-5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    hasChanges 
                      ? 'bg-ember text-white hover:bg-ember-glow cursor-pointer' 
                      : 'bg-ember/50 text-white/50 cursor-not-allowed'
                  )}
                >
                  Speichern
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
