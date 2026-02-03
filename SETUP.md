# Vox2Notes - Setup Guide

## Schnellstart

### 1. Dependencies installieren

```bash
cd vox2notes
npm install
```

### 2. Development Server starten

```bash
npm run dev
```

Öffne dann http://localhost:3000 im Browser.

### 3. API Key konfigurieren

1. Klicke auf das ⚙️ Settings-Icon (oben rechts)
2. Füge deinen OpenAI API-Key ein:
   - **OpenAI API Key**: https://platform.openai.com/api-keys

> **Hinweis**: Es wird nur ein OpenAI API-Key benötigt. Dieser wird sowohl für die Transkription (Whisper) als auch für die Textverarbeitung (GPT-4o-mini) verwendet.

## Desktop-App bauen

### Voraussetzungen

- Node.js 18+
- Rust (für Tauri Desktop Build)

### Rust installieren (falls nicht vorhanden)

**Windows:**
```bash
# Lade den Installer von https://rustup.rs herunter und führe ihn aus
```

**macOS/Linux:**
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### Desktop-App starten

```bash
# Development Mode (mit Hot-Reload)
npm run tauri:dev

# Production Build erstellen
npm run tauri:build
```

Die fertige App findest du in `src-tauri/target/release/bundle/`.

## Nutzung

### Basic Workflow

1. **Starten**: App öffnen
2. **Modus wählen**: Gewünschten Enrichment-Modus auswählen
3. **Aufnehmen**: Großen Button klicken oder `Cmd/Ctrl + Shift + V`
4. **Sprechen**: Deine Gedanken äußern
5. **Beenden**: Erneut klicken/Hotkey drücken
6. **Nutzen**: Ergebnis wird verarbeitet und in Clipboard kopiert

### Hotkey-Workflow

Der globale Hotkey `Cmd/Ctrl + Shift + V` funktioniert auch wenn die App im Hintergrund ist:

1. Hotkey drücken → Aufnahme startet
2. Sprechen
3. Hotkey erneut drücken → Verarbeitung startet
4. Ergebnis automatisch in Clipboard
5. `Cmd/Ctrl + V` in beliebiger App zum Einfügen

## Häufige Probleme & Lösungen

### Problem: Rote Markierungen in VS Code

**Ursache**: Dependencies sind nicht installiert.

**Lösung**:
```bash
npm install
```

Falls das nicht hilft:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Problem: "Module not found" Fehler

**Lösung**: Stelle sicher, dass du im richtigen Ordner bist:
```bash
cd vox2notes
npm install
```

### Problem: TypeScript Fehler in VS Code

**Lösung**: VS Code neustarten oder TypeScript Server neu laden:
1. `Ctrl+Shift+P` (oder `Cmd+Shift+P` auf Mac)
2. "TypeScript: Restart TS Server" eingeben und ausführen

### Problem: Mikrofon-Zugriff verweigert

**Lösung**:
- **Browser**: Erlaube Mikrofon-Zugriff in der Adressleiste (Schloss-Icon klicken)
- **Windows**: Einstellungen → Datenschutz → Mikrofon → App-Zugriff erlauben
- **macOS**: Systemeinstellungen → Sicherheit → Datenschutz → Mikrofon

### Problem: API-Aufrufe fehlschlagen

**Mögliche Ursachen**:
1. Ungültiger API-Key
2. API-Key hat nicht genug Credits
3. Falscher API-Key (z.B. Anthropic statt OpenAI)

**Lösung**:
1. Prüfe deinen API-Key auf https://platform.openai.com/api-keys
2. Stelle sicher, dass du Guthaben hast
3. Der Key sollte mit `sk-` beginnen

### Problem: Tauri Build schlägt fehl

**Lösung für Windows**:
```bash
# Visual Studio Build Tools installieren
# https://visualstudio.microsoft.com/visual-cpp-build-tools/

# Dann Rust neu installieren
rustup update
```

**Lösung für macOS**:
```bash
xcode-select --install
rustup update
```

### Problem: Hotkey funktioniert nicht

**Mögliche Ursachen**:
- Im Browser funktioniert der globale Hotkey nur wenn das Fenster fokussiert ist
- Andere Apps blockieren den Hotkey

**Lösung**:
- Nutze die Desktop-App (Tauri) für echte globale Hotkeys
- Ändere den Hotkey in den Einstellungen

## Einstellungen

### Standard-Modus ändern

In den Einstellungen kannst du festlegen, welcher Enrichment-Modus beim Start vorausgewählt ist.

### Eigener System-Prompt

Du kannst zusätzliche Anweisungen für die KI hinterlegen, z.B.:
- "Verwende immer formelle Sprache"
- "Füge am Ende immer eine Zusammenfassung hinzu"
- "Antworte immer auf Englisch"

Diese Anweisungen werden zu jedem Enrichment-Modus hinzugefügt.

## Datenspeicherung

| Was | Wo | Sicherheit |
|-----|-----|------------|
| API-Key | localStorage (Browser) | Lokal auf deinem Rechner |
| Einstellungen | localStorage | Lokal auf deinem Rechner |
| Verlauf | localStorage | Lokal auf deinem Rechner |
| Audio | Nur temporär im RAM | Wird nicht gespeichert |

> **Hinweis**: Der API-Key wird im Klartext gespeichert. Er verlässt deinen Rechner nur für API-Aufrufe an OpenAI.

## Ordnerstruktur

```
vox2notes/
├── src/
│   ├── app/           # Next.js Seiten
│   ├── components/    # React Komponenten
│   ├── hooks/         # Custom React Hooks
│   ├── lib/           # Utilities & API
│   └── store/         # Zustand State Store
├── src-tauri/         # Tauri (Desktop) Konfiguration
├── package.json
└── tailwind.config.js
```
