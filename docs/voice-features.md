# Voice Features

Babel Translate uses the browser's built-in **Web Speech API** for voice input (`SpeechRecognition`) and text-to-speech playback (`speechSynthesis`). No external audio libraries are bundled.

> **Testing Caveat:** Physical microphone capture and speaker/audio output hardware were **not** verified in headless automated tests (`tests/smoke.test.mjs`). Automated tests only verify DOM wiring, error isolation, and `resolveVoiceInputLang()` logic using mocked browser globals.

---

## Voice Input (`SpeechRecognition`)

- **API Used:** `window.SpeechRecognition || window.webkitSpeechRecognition`
- **Configuration:**
  - `recognition.continuous = false` (single-utterance mode)
  - `recognition.interimResults = false`
- **Language Selection (`resolveVoiceInputLang`):**
  - Uses the selected `#source-lang` code directly when a specific language is chosen.
  - Because Web Speech API does not support `Auto-Detect`, selecting `auto` falls back to `navigator.language || "en-US"` and shows a status warning:
    `"Voice input using browser locale (<locale>); Auto-Detect is not supported by Web Speech API."`
- **Workflow:**
  1. Click **Voice** (`#mic-btn`) to start listening (`.listening` class is added while active).
  2. Click **Voice** again while listening to call `recognition.stop()`.
  3. On `onresult`, the transcript is written to `#source-text` and translated immediately.

---

## Text-to-Speech (`speechSynthesis`)

- **API Used:** `window.speechSynthesis` and `SpeechSynthesisUtterance`
- **Workflow:**
  1. Click **Speak** (`#speak-btn`) in the target pane footer.
  2. If `#target-text` is empty, the status banner warns `"Nothing to speak yet. Translate some text first."`
  3. Cancels any currently queued speech (`window.speechSynthesis.cancel()`), sets `utterance.lang` to `#target-lang`, and calls `window.speechSynthesis.speak(utterance)`.

---

## Permissions & Browser Compatibility

- **Microphone Permission:** `SpeechRecognition` requires microphone permission from the user and a secure context (`https://` or `localhost`).
- **Browser Support:**
  - If `SpeechRecognition` is unavailable in the browser, `#mic-btn` is disabled with the title `"Voice input not supported in this browser"`.
  - If `speechSynthesis` is unavailable, clicking **Speak** displays `"Text-to-speech not supported in this browser."` in the status banner.
  - Availability of `SpeechRecognition` and installed TTS voices depends on the browser vendor and operating system.

---

## Isolated `Voice` Error Handling

Voice and TTS feedback updates `#status-banner` (`#status-msg`) **only**—it never overwrites `#provider-badge` or `#translation-status` from an active or previous translation.

`recognition.onerror` maps Web Speech error codes to clear messages:

| Error Code | Status Message |
| :--- | :--- |
| `not-allowed` / `service-not-allowed` | `"Voice input blocked: allow microphone access in your browser settings and try again."` |
| `no-speech` | `"Voice input: no speech detected. Speak closer to the microphone and try again."` |
| `audio-capture` | `"Voice input error: no microphone detected. Check your audio input device."` |
| `network` | `"Voice input error: speech recognition network error. Check your connection and try again."` |
| Any other error | `"Voice input error: check microphone permissions and audio device, then try again."` |

If `recognition.start()` throws synchronously, a `try/catch` displays `"Could not start voice input: check microphone permissions or reload the page."`

---

## Privacy Implications

- Depending on your browser and OS, `SpeechRecognition` may stream microphone audio to the browser vendor's cloud speech service, and `speechSynthesis` may use OS-level or cloud-hosted voices.
- Do not dictate confidential, personal, or sensitive information using browser voice input.
