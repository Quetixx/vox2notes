# Vox2Notes 🎙️✨

Eine Desktop-Anwendung, die Spracheingaben aufnimmt, transkribiert und durch KI-gestützte Verarbeitung in strukturierte, nutzbare Outputs verwandelt.

## Das Problem

Im Arbeitsalltag entstehen viele Gedanken, Ideen und Informationen, die schnell festgehalten werden müssen:
- Spontane Meeting-Notizen
- Ideen während des Pendelns  
- Schnelle Aufgabenlisten
- E-Mail-Entwürfe "on the go"

Das **Problem**: Vom gesprochenen Wort zum nutzbaren, strukturierten Text ist der Weg oft umständlich. Transkription allein reicht nicht - der Output muss direkt verwendbar sein.

**Vox2Notes** löst dieses Problem durch eine nahtlose Pipeline: **Sprechen → Transkribieren → Anreichern → Nutzen**.

## Features

- 🎤 **One-Click Recording** - Aufnahme per Klick oder globalem Hotkey
- 📊 **Live Audio Feedback** - Visuelle Wellenform während der Aufnahme
- 📝 **Whisper Transcription** - Hochwertige Transkription via OpenAI Whisper
- 🤖 **KI-Enrichment** - Intelligente Verarbeitung durch GPT-4
- 📋 **Auto-Clipboard** - Ergebnis direkt in der Zwischenablage
- 🌐 **Mehrsprachig** - Automatische Spracherkennung
- ⌨️ **Global Hotkey** - `Cmd/Ctrl + Shift + V` für nahtlose Nutzung
- 📜 **Verlauf** - Zugriff auf frühere Aufnahmen
- ⚙️ **Anpassbar** - Standard-Modus und eigene System-Prompts konfigurierbar

### Enrichment-Modi

| Modus | Beschreibung |
|-------|--------------|
| **Notizen** | Strukturierte Notizen mit Überschriften und Bulletpoints |
| **Zusammenfassung** | Kompakte 2-4 Satz Zusammenfassung |
| **Aufgaben** | Extrahierte Action Items und Tasks |
| **E-Mail** | Professioneller E-Mail-Entwurf |
| **Übersetzen** | Automatische DE↔EN Übersetzung |
| **Verfeinern** | Grammatik- und Stilverbesserung |

## Architektur

```
┌─────────────────────────────────────────────────────────────────┐
│                        Desktop App (Tauri)                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐       │
│  │   Frontend   │    │   State      │    │   Native     │       │
│  │   (Next.js)  │◄──►│   (Zustand)  │◄──►│   Bridge     │       │
│  │              │    │              │    │   (Tauri)    │       │
│  └──────┬───────┘    └──────────────┘    └──────┬───────┘       │
│         │                                       │               │
│         ▼                                       ▼               │
│  ┌──────────────┐                        ┌──────────────┐       │
│  │   Web Audio  │                        │   Plugins    │       │
│  │   Recording  │                        │ • Shortcuts  │       │
│  └──────┬───────┘                        │ • Clipboard  │       │
│         │                                │ • Notif.     │       │
│         ▼                                └──────────────┘       │
└─────────┼───────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                         OpenAI API                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐              ┌──────────────┐                 │
│  │   Whisper    │              │   GPT-4o     │                 │
│  │              │─────────────►│   mini       │                 │
│  │              │  transcript  │              │                 │
│  │ Transcription│              │  Enrichment  │                 │
│  └──────────────┘              └──────────────┘                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Technologie-Stack

| Komponente | Technologie | Begründung |
|------------|-------------|------------|
| **Framework** | Next.js 15 | React-basiert, moderne DX, einfaches Static Export |
| **Desktop Runtime** | Tauri 2.0 | Leichtgewichtig (~10MB), native Performance, Rust-Sicherheit |
| **State Management** | Zustand | Minimalistisch, TypeScript-native, kein Boilerplate |
| **Styling** | Tailwind CSS | Utility-first, schnelle Iteration, konsistentes Design |
| **Animation** | Framer Motion | Deklarative Animationen, Physics-basiert |
| **Transcription** | OpenAI Whisper | State-of-the-art ASR, mehrsprachig |
| **Enrichment** | OpenAI GPT-4o-mini | Schnelle, kostengünstige Textverarbeitung |

### Datenfluss

```
1. User aktiviert Recording (Button oder Hotkey)
   │
2. Web Audio API nimmt Mikrofon-Stream auf
   │
3. MediaRecorder erzeugt Audio-Blob (WebM/Opus)
   │
4. Audio-Blob wird an OpenAI Whisper API gesendet
   │
5. Whisper gibt Transkript zurück
   │
6. Transkript + gewählter Modus gehen an GPT-4o-mini
   │
7. GPT verarbeitet und reichert an
   │
8. Ergebnis wird angezeigt und (optional) in Clipboard kopiert
```

## Design-Entscheidungen

### Warum Tauri statt Electron?

- **Bundle-Größe**: ~10MB vs ~150MB bei Electron
- **RAM-Verbrauch**: ~30MB vs ~100MB+
- **Sicherheit**: Rust-basierter Backend, kein Node.js im Main-Process
- **Native Feeling**: Bessere OS-Integration (Tray, Shortcuts)

### Warum Client-seitige API-Aufrufe?

- **Keine Backend-Infrastruktur** nötig
- **Keine Latenz** durch zusätzlichen Server-Hop
- **Datenschutz**: Audio-Daten gehen direkt an OpenAI, nicht über unseren Server
- **Einfachheit**: User verwalten eigene API-Keys

### Warum nur OpenAI API?

- **Ein API-Key**: Einfachere Einrichtung für Endnutzer
- **Konsistenz**: Whisper und GPT-4 aus einer Hand
- **Kosteneffizienz**: GPT-4o-mini ist schnell und günstig

### State Management mit Zustand

- **Minimaler Boilerplate** im Vergleich zu Redux
- **TypeScript-native** ohne zusätzliche Typdefinitionen
- **Einfache Persistierung** für Settings und History via localStorage

## Projektstruktur

```
vox2notes/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── globals.css         # Globale Styles + Tailwind
│   │   ├── layout.tsx          # Root Layout
│   │   └── page.tsx            # Hauptseite
│   ├── components/
│   │   ├── ModeSelector.tsx    # Enrichment-Modus Auswahl
│   │   ├── ResultPanel.tsx     # Ergebnis-Anzeige
│   │   ├── SettingsModal.tsx   # Einstellungen
│   │   └── VoiceVisualizer.tsx # Audio-Visualisierung
│   ├── hooks/
│   │   ├── useAudioRecorder.ts # Audio Recording Logic
│   │   └── useHotkey.ts        # Global Shortcut Handler
│   ├── lib/
│   │   └── api.ts              # API-Aufrufe (Whisper, GPT-4)
│   └── store/
│       └── index.ts            # Zustand State Store
├── src-tauri/
│   ├── src/
│   │   └── main.rs             # Tauri Entry Point
│   ├── capabilities/
│   │   └── default.json        # Tauri Permissions
│   ├── Cargo.toml              # Rust Dependencies
│   └── tauri.conf.json         # Tauri Konfiguration
├── package.json
├── tailwind.config.js
├── next.config.js
└── README.md
```

## Erweiterungsmöglichkeiten

### Zusätzliche Enrichment-Modi
- Meeting-Protokoll Generator
- Code Documentation
- Social Media Posts
- Brainstorming-Strukturierung

### Technische Erweiterungen
- Lokale Transcription mit whisper.cpp
- Offline-Modus mit lokalem LLM
- Cloud-Sync für History
- System Tray Integration (als Resident-Programm)
- Team-Features (geteilte Templates)

## Lizenz

MIT License

---

**Entwickelt mit ❤️ für produktiveres Arbeiten**