import { useEffect, useCallback, useRef } from 'react';

// Check if we're in Tauri environment
const isTauri = typeof window !== 'undefined' && '__TAURI__' in window;

interface UseHotkeyOptions {
  enabled?: boolean;
}

export function useHotkey(
  shortcut: string,
  callback: () => void,
  options: UseHotkeyOptions = {}
) {
  const { enabled = true } = options;
  const callbackRef = useRef(callback);
  const isRegisteredRef = useRef(false);

  // Update callback ref when it changes
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  // Parse shortcut string to key combo
  const parseShortcut = useCallback((shortcut: string) => {
    const parts = shortcut.toLowerCase().split('+');
    return {
      ctrl: parts.includes('control') || parts.includes('commandorcontrol'),
      meta: parts.includes('command') || parts.includes('commandorcontrol'),
      shift: parts.includes('shift'),
      alt: parts.includes('alt'),
      key: parts[parts.length - 1],
    };
  }, []);

  // Fallback keyboard handler for web/dev
  useEffect(() => {
    if (!enabled || isTauri) return;

    const combo = parseShortcut(shortcut);

    const handleKeyDown = (event: KeyboardEvent) => {
      const matchesMod = 
        (combo.ctrl && event.ctrlKey) || 
        (combo.meta && event.metaKey) ||
        (!combo.ctrl && !combo.meta);
      
      const matchesShift = combo.shift ? event.shiftKey : !event.shiftKey || combo.key.length > 1;
      const matchesAlt = combo.alt ? event.altKey : !event.altKey;
      const matchesKey = event.key.toLowerCase() === combo.key;

      if (matchesMod && matchesShift && matchesAlt && matchesKey) {
        event.preventDefault();
        callbackRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, shortcut, parseShortcut]);

  // Tauri global shortcut handler
  useEffect(() => {
    if (!enabled || !isTauri) return;

    let cleanup: (() => void) | null = null;

    const registerShortcut = async () => {
      try {
        const { register, unregister } = await import('@tauri-apps/plugin-global-shortcut');
        
        // Unregister first if already registered
        if (isRegisteredRef.current) {
          try {
            await unregister(shortcut);
          } catch {
            // Ignore errors when unregistering
          }
        }

        await register(shortcut, () => {
          callbackRef.current();
        });
        
        isRegisteredRef.current = true;
        cleanup = async () => {
          try {
            await unregister(shortcut);
            isRegisteredRef.current = false;
          } catch {
            // Ignore errors when cleaning up
          }
        };
      } catch (error) {
        console.error('Failed to register global shortcut:', error);
      }
    };

    registerShortcut();

    return () => {
      if (cleanup) cleanup();
    };
  }, [enabled, shortcut]);

  return null;
}

// Utility to format shortcut for display
export function formatShortcut(shortcut: string): string {
  const isMac = typeof navigator !== 'undefined' && navigator.platform.includes('Mac');
  
  return shortcut
    .replace('CommandOrControl', isMac ? '⌘' : 'Ctrl')
    .replace('Control', isMac ? '⌃' : 'Ctrl')
    .replace('Command', '⌘')
    .replace('Shift', isMac ? '⇧' : 'Shift')
    .replace('Alt', isMac ? '⌥' : 'Alt')
    .replace(/\+/g, ' + ')
    .toUpperCase();
}
