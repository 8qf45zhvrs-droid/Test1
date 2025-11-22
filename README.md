# Pomodoro Fokus

Eine fokussierte Pomodoro-App angelehnt an focus-now.app: schnelle Umschaltung der Phasen, sichtbarer Fortschritt und automatische Übergänge.

## Nutzung

1. Starte einen einfachen Server, z. B. mit Python:
   ```bash
   python -m http.server 8000
   ```
2. Öffne danach `http://localhost:8000` im Browser.

## Funktionen

- Modus-Umschaltung (Fokus, kurze und lange Pause) wie in focus-now.app
- Start/Pause, Zurücksetzen, Überspringen sowie optionaler Auto-Start der nächsten Phase
- Konfigurierbare Dauer für Arbeit, kurze/lange Pause und Intervall bis zur langen Pause
- Fortschrittsring, Anzeige der nächsten Phase und Hinweis zur nächsten langen Pause
- Tagesfokus-Zähler (Streak) basierend auf erledigten Pomodoros
