# Launch post draft

## X / Twitter

I built WhisperTxt: drop in a 3-hour video, get a word-timed transcript in minutes. Entirely in your browser.

- Decodes MP4, MOV, MKV, MP3, FLAC and more client-side
- Chunks with overlap so no word is lost at a seam
- Survives rate limits and tab reloads
- Click any word to jump to it
- SRT, VTT, TXT, JSON export

No server. No signup. Your Groq key, your audio.

whispertxt.vercel.app

## LinkedIn

**Transcription apps charge per minute. WhisperTxt does it for free, in your browser, with no server at all.**

WhisperTxt turns any audio or video into a word-timed transcript using Groq's Whisper API and your own key.

What makes it different:

- **Hours of audio, flat memory.** A Web Worker decodes and resamples the file locally, then cuts it into 5-minute overlapping chunks. A three-hour recording uses the same memory as a ten-minute one.
- **Never loses a word.** Overlapping chunks are merged at the middle of each seam, so every word is kept exactly once.
- **Never loses progress.** Each chunk is saved the moment it lands. Rate limited? It waits and carries on. Closed the tab? Pick up where you left off.
- **Built for reading.** The current word lights up during playback, click any word to seek, and search across every transcript you've made.
- **Private by construction.** A Content Security Policy locks the page to its own origin and api.groq.com, and an end-to-end test fails if the app ever talks to anything else.

React 19, TypeScript, Vite, Dexie, Mediabunny, ffmpeg.wasm. Open source, MIT.

Try it: https://whispertxt.vercel.app
Code: https://github.com/myselfshravan/whispertxt
