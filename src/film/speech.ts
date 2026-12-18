/**
 * Speaks the film's lines with the browser's built-in synthetic voices, kept in
 * step with the player: a line starts when the playhead reaches it, and speech
 * stops on pause, seek, mute and the end.
 */
import type { PlayerRef } from '@remotion/player';
import type { Speaker } from './script';
import type { VoicedLine } from './timeline';
import { VOICE_PREFERENCES, forTheEar, recordedVoice } from './voices';

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

export const speechAvailable = () => synth !== null;

function pickVoices(): Partial<Record<Speaker, SpeechSynthesisVoice>> {
  if (!synth) return {};
  const all = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
  const used = new Set<string>();
  const chosen: Partial<Record<Speaker, SpeechSynthesisVoice>> = {};
  (['groundwork', 'devon', 'maya'] as Speaker[]).forEach((speaker) => {
    const prefs = VOICE_PREFERENCES[speaker].names;
    const match =
      prefs.map((name) => all.find((v) => v.name.startsWith(name) && !used.has(v.name))).find(Boolean) ??
      all.find((v) => v.lang === 'en-US' && !used.has(v.name)) ??
      all.find((v) => !used.has(v.name));
    if (match) {
      chosen[speaker] = match;
      used.add(match.name);
    }
  });
  return chosen;
}

/** Wires speech to a player. Returns a function that unhooks it. */
export function attachSpeech(player: PlayerRef, lines: VoicedLine[]): () => void {
  if (!synth) return () => {};
  let voices = pickVoices();
  const onVoices = () => {
    voices = pickVoices();
  };
  synth.addEventListener?.('voiceschanged', onVoices);

  let last = player.getCurrentFrame();
  let playing = player.isPlaying();
  let muted = player.isMuted();

  const speak = (line: VoicedLine) => {
    if (recordedVoice(line.id)) return;
    synth.cancel();
    const pref = VOICE_PREFERENCES[line.speaker];
    // One utterance per sentence: some engines stop long utterances part-way.
    const sentences = forTheEar(line.text).match(/[^.!?]+[.!?]*/g) ?? [line.text];
    sentences.forEach((sentence) => {
      const u = new SpeechSynthesisUtterance(sentence.trim());
      const voice = voices[line.speaker];
      if (voice) u.voice = voice;
      u.pitch = pref.pitch;
      u.rate = pref.rate;
      synth.speak(u);
    });
  };

  const onFrame = (e: { detail: { frame: number } }) => {
    const frame = e.detail.frame;
    if (playing && !muted) {
      const due = lines.filter((l) => l.start > last && l.start <= frame);
      if (due.length > 0) speak(due[due.length - 1]);
    }
    last = frame;
  };
  const onPlay = () => {
    playing = true;
    last = player.getCurrentFrame();
    // A silent utterance inside the click unlocks speech on browsers that need a gesture.
    synth.speak(new SpeechSynthesisUtterance(''));
  };
  const stop = () => {
    synth.cancel();
  };
  const onPause = () => {
    playing = false;
    stop();
  };
  const onSeek = (e: { detail: { frame: number } }) => {
    stop();
    last = e.detail.frame;
  };
  const onMute = (e: { detail: { isMuted: boolean } }) => {
    muted = e.detail.isMuted;
    if (muted) stop();
  };

  player.addEventListener('frameupdate', onFrame);
  player.addEventListener('play', onPlay);
  player.addEventListener('pause', onPause);
  player.addEventListener('ended', onPause);
  player.addEventListener('seeked', onSeek);
  player.addEventListener('mutechange', onMute);

  return () => {
    stop();
    synth.removeEventListener?.('voiceschanged', onVoices);
    player.removeEventListener('frameupdate', onFrame);
    player.removeEventListener('play', onPlay);
    player.removeEventListener('pause', onPause);
    player.removeEventListener('ended', onPause);
    player.removeEventListener('seeked', onSeek);
    player.removeEventListener('mutechange', onMute);
  };
}
