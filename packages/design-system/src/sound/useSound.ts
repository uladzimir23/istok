/**
 * React hook'и для UI sounds.
 *
 * useSound() → { play, muted, setMuted, volume, setVolume }
 * useSoundPresetOn(trigger, preset) — играет preset когда trigger становится true.
 */

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getSoundEngine, type SoundPresetName } from "./sound.ts";

export function useSound() {
  const engine = getSoundEngine();
  const muted = useSyncExternalStore(
    (cb) => engine.subscribe(cb),
    () => engine.isMuted(),
    () => false,
  );
  const volume = useSyncExternalStore(
    (cb) => engine.subscribe(cb),
    () => engine.getVolume(),
    () => 0.7,
  );
  const play = useCallback((preset: SoundPresetName) => engine.play(preset), [engine]);
  const setMuted = useCallback((v: boolean) => engine.setMuted(v), [engine]);
  const setVolume = useCallback((v: number) => engine.setVolume(v), [engine]);
  const toggleMute = useCallback(() => engine.setMuted(!engine.isMuted()), [engine]);
  return { play, muted, setMuted, volume, setVolume, toggleMute };
}

/** Играет preset при каждой смене triggerValue на truthy-значение. */
export function useSoundOnTrigger<T>(triggerValue: T, preset: SoundPresetName): void {
  const engine = getSoundEngine();
  const prev = useRef<T>(triggerValue);
  useEffect(() => {
    if (!prev.current && triggerValue) engine.play(preset);
    prev.current = triggerValue;
  }, [triggerValue, preset, engine]);
}

/** Играет preset один раз при mount'е. Для входных анимаций модалки, etc. */
export function useSoundOnMount(preset: SoundPresetName): void {
  const engine = getSoundEngine();
  const played = useRef(false);
  useEffect(() => {
    if (played.current) return;
    played.current = true;
    engine.play(preset);
  }, [engine, preset]);
}

/** Прикрепить preset к кнопке/элементу — возвращает onPointerDown handler. */
export function useSoundOnClick(preset: SoundPresetName = "click") {
  const engine = getSoundEngine();
  return useCallback(
    (e?: React.SyntheticEvent) => {
      void e;
      engine.play(preset);
    },
    [engine, preset],
  );
}

// Unused fallback helper (depends on state shape).
export { useState };
