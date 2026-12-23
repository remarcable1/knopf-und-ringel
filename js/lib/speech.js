import { app } from '../core/state.js';

const LOCALE = { de: 'de-DE', en: 'en-GB', fr: 'fr-FR', es: 'es-ES' };

export const canSpeak = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

/** Stimmen des Geräts zuerst: Sie funktionieren auch ohne Internet. */
function findVoice(lang) {
  const voices = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(lang));
  return voices.find(v => v.localService) || voices[0] || null;
}

export function stopSpeaking() {
  if (canSpeak()) speechSynthesis.cancel();
}

/** Liest Text vor. Ergibt false, wenn das Gerät keine passende Stimme hat. */
export function speak(text) {
  if (!canSpeak()) return false;
  const voice = findVoice(app.data.lang);
  if (!voice && speechSynthesis.getVoices().length) return false;
  stopSpeaking();
  const u = new SpeechSynthesisUtterance(text.replace(/[●▲]/g, ' ').replace(/\s+/g, ' ').trim());
  u.lang = LOCALE[app.data.lang];
  if (voice) u.voice = voice;
  u.rate = 0.9;
  speechSynthesis.speak(u);
  return true;
}
