import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AppState = 'idle' | 'recording' | 'transcribing' | 'enriching' | 'complete' | 'error';

export type EnrichmentMode = 
  | 'notes'        // Structured notes with key points
  | 'summary'      // Concise summary
  | 'action'       // Action items and tasks
  | 'email'        // Professional email draft
  | 'translate'    // Translation to another language
  | 'refine';      // Grammar and style refinement

export interface Settings {
  hotkey: string;
  openaiApiKey: string;
  language: string;
  autoClipboard: boolean;
  soundEnabled: boolean;
  defaultEnrichmentMode: EnrichmentMode;
  customSystemPrompt: string;
}

interface AppStore {
  // Core state
  state: AppState;
  setState: (state: AppState) => void;
  
  // Recording
  isRecording: boolean;
  recordingDuration: number;
  setIsRecording: (recording: boolean) => void;
  setRecordingDuration: (duration: number) => void;
  
  // Transcription
  transcript: string;
  setTranscript: (text: string) => void;
  
  // Enrichment
  enrichmentMode: EnrichmentMode;
  enrichedContent: string;
  setEnrichmentMode: (mode: EnrichmentMode) => void;
  setEnrichedContent: (content: string) => void;
  
  // History
  history: HistoryEntry[];
  addToHistory: (entry: HistoryEntry) => void;
  clearHistory: () => void;
  
  // Settings
  settings: Settings;
  updateSettings: (settings: Partial<Settings>) => void;
  
  // Error handling
  error: string | null;
  setError: (error: string | null) => void;
  
  // Reset
  reset: () => void;
}

export interface HistoryEntry {
  id: string;
  timestamp: Date;
  transcript: string;
  enrichedContent: string;
  mode: EnrichmentMode;
}

const defaultSettings: Settings = {
  hotkey: 'CommandOrControl+Shift+V',
  openaiApiKey: '',
  language: 'auto',
  autoClipboard: true,
  soundEnabled: true,
  defaultEnrichmentMode: 'notes',
  customSystemPrompt: '',
};

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Core state
      state: 'idle',
      setState: (state) => set({ state }),
      
      // Recording
      isRecording: false,
      recordingDuration: 0,
      setIsRecording: (isRecording) => set({ isRecording }),
      setRecordingDuration: (recordingDuration) => set({ recordingDuration }),
      
      // Transcription
      transcript: '',
      setTranscript: (transcript) => set({ transcript }),
      
      // Enrichment - use default from settings
      enrichmentMode: defaultSettings.defaultEnrichmentMode,
      enrichedContent: '',
      setEnrichmentMode: (enrichmentMode) => set({ enrichmentMode }),
      setEnrichedContent: (enrichedContent) => set({ enrichedContent }),
      
      // History
      history: [],
      addToHistory: (entry) => set((state) => ({ 
        history: [entry, ...state.history].slice(0, 50)
      })),
      clearHistory: () => set({ history: [] }),
      
      // Settings
      settings: defaultSettings,
      updateSettings: (newSettings) => set((state) => {
        const updated = { ...state.settings, ...newSettings };
        // If default mode changed, update current mode too
        if (newSettings.defaultEnrichmentMode && state.enrichmentMode === state.settings.defaultEnrichmentMode) {
          return { 
            settings: updated,
            enrichmentMode: newSettings.defaultEnrichmentMode
          };
        }
        return { settings: updated };
      }),
      
      // Error handling
      error: null,
      setError: (error) => set({ error }),
      
      // Reset
      reset: () => set({
        state: 'idle',
        isRecording: false,
        recordingDuration: 0,
        transcript: '',
        enrichedContent: '',
        error: null,
      }),
    }),
    {
      name: 'vox2notes-storage',
      partialize: (state) => ({ 
        settings: state.settings,
        history: state.history,
        enrichmentMode: state.enrichmentMode,
      }),
    }
  )
);
