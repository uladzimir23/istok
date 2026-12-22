/**
 * SoundToggle — компактная кнопка mute/unmute звуков интерфейса.
 * Иконка HiVolume / HiMute переключается от state. Клик ↔ play "toggleOn|Off".
 */

import { HiMute, HiVolume } from "../icons/hugeicons.tsx";
import { useSound } from "./useSound.ts";

export interface SoundToggleProps {
  size?: number;
  className?: string;
  title?: string;
}

export function SoundToggle({ size = 16, className, title }: SoundToggleProps) {
  const { muted, toggleMute, play } = useSound();
  const Icon = muted ? HiMute : HiVolume;
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        toggleMute();
        // После unmute сразу играем звук чтобы юзер услышал что звуки включены.
        if (muted) play("toggleOn");
      }}
      aria-pressed={!muted}
      aria-label={muted ? "Включить звуки" : "Выключить звуки"}
      title={title ?? (muted ? "Звуки выкл" : "Звуки вкл")}
    >
      <Icon size={size} />
    </button>
  );
}
