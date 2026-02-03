import { EnrichmentMode } from '@/store';

// Transcription using OpenAI Whisper
export async function transcribeAudio(
  audioBlob: Blob,
  apiKey: string,
  language: string = 'auto'
): Promise<string> {
  const formData = new FormData();
  formData.append('file', audioBlob, 'recording.webm');
  formData.append('model', 'whisper-1');
  formData.append('response_format', 'text');
  
  if (language !== 'auto') {
    formData.append('language', language);
  }

  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `Transkription fehlgeschlagen: ${response.status}`);
  }

  const text = await response.text();
  return text.trim();
}

// Base enrichment prompts for each mode
const enrichmentPrompts: Record<EnrichmentMode, string> = {
  notes: `Du bist ein Experte für das Erstellen strukturierter Notizen. 
Verwandle die folgende Transkription in gut organisierte Notizen mit:
- Klaren Überschriften für Hauptthemen
- Bulletpoints für wichtige Punkte
- Hervorhebung von Schlüsselbegriffen
- Logischer Struktur und Gliederung

Behalte alle wichtigen Informationen bei, entferne aber Füllwörter und Wiederholungen.
Antworte in der gleichen Sprache wie die Eingabe.`,

  summary: `Du bist ein Experte für prägnante Zusammenfassungen.
Erstelle eine kompakte Zusammenfassung der folgenden Transkription:
- Fasse die Kernaussagen in 2-4 Sätzen zusammen
- Hebe die wichtigsten Erkenntnisse hervor
- Bleibe objektiv und genau
- Verzichte auf unwichtige Details

Antworte in der gleichen Sprache wie die Eingabe.`,

  action: `Du bist ein Produktivitätsexperte.
Extrahiere alle Aufgaben und nächsten Schritte aus der folgenden Transkription:
- Liste klare, umsetzbare Aufgaben auf
- Füge Deadlines hinzu, falls erwähnt
- Ordne nach Priorität (wenn erkennbar)
- Markiere verantwortliche Personen (falls genannt)

Formatiere als übersichtliche Aufgabenliste.
Antworte in der gleichen Sprache wie die Eingabe.`,

  email: `Du bist ein Experte für professionelle Kommunikation.
Verwandle die folgende Transkription in eine professionelle E-Mail:
- Passende Betreffzeile
- Höfliche Anrede
- Klarer, strukturierter Inhalt
- Professioneller Abschluss

Behalte alle wichtigen Informationen bei, formuliere aber professionell und prägnant.
Antworte in der gleichen Sprache wie die Eingabe.`,

  translate: `Du bist ein professioneller Übersetzer.
Übersetze die folgende Transkription:
- Falls der Text auf Deutsch ist, übersetze ins Englische
- Falls der Text auf Englisch ist, übersetze ins Deutsche
- Bei anderen Sprachen, übersetze ins Englische

Behalte den Ton und Stil des Originals bei.
Markiere die Ausgangs- und Zielsprache.`,

  refine: `Du bist ein Lektor und Stilexperte.
Verbessere die folgende Transkription:
- Korrigiere Grammatik und Rechtschreibung
- Verbessere Satzstruktur und Lesbarkeit
- Entferne Füllwörter und Redundanzen
- Behalte die ursprüngliche Bedeutung und den Ton bei

Liefere den verfeinerten Text ohne zusätzliche Erklärungen.
Antworte in der gleichen Sprache wie die Eingabe.`,
};

// Enrichment using OpenAI GPT-4
export async function enrichTranscript(
  transcript: string,
  mode: EnrichmentMode,
  apiKey: string,
  customSystemPrompt?: string
): Promise<string> {
  // Build system prompt: base prompt + optional custom additions
  let systemPrompt = enrichmentPrompts[mode];
  
  if (customSystemPrompt && customSystemPrompt.trim()) {
    systemPrompt += `\n\nZusätzliche Anweisungen:\n${customSystemPrompt.trim()}`;
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: `Transkription:\n${transcript}`,
        },
      ],
      temperature: 0.7,
      max_tokens: 4096,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `Verarbeitung fehlgeschlagen: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// Copy to clipboard utility
export async function copyToClipboard(text: string): Promise<boolean> {
  // Check if we're in Tauri
  if (typeof window !== 'undefined' && '__TAURI__' in window) {
    try {
      const { writeText } = await import('@tauri-apps/plugin-clipboard-manager');
      await writeText(text);
      return true;
    } catch (error) {
      console.error('Tauri clipboard failed:', error);
    }
  }
  
  // Fallback to browser API
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Browser clipboard failed:', error);
    return false;
  }
}

// Show notification
export async function showNotification(title: string, body: string): Promise<void> {
  if (typeof window !== 'undefined' && '__TAURI__' in window) {
    try {
      const { sendNotification } = await import('@tauri-apps/plugin-notification');
      await sendNotification({ title, body });
      return;
    } catch (error) {
      console.error('Tauri notification failed:', error);
    }
  }
  
  // Fallback to browser notifications
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}
