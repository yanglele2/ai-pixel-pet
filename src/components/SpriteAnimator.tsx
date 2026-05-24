import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { ActionPack, PixelFrame } from "../domain/types";

interface SpriteAnimatorProps {
  action: ActionPack;
  muted: boolean;
}

export function SpriteAnimator({ action, muted }: SpriteAnimatorProps) {
  const [frameIndex, setFrameIndex] = useState(0);
  const frames = action.frames.length > 0 ? action.frames : [];
  const frame = frames[frameIndex] ?? frames[0];

  useEffect(() => {
    setFrameIndex(0);
  }, [action.actionKey]);

  useEffect(() => {
    if (frames.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setFrameIndex((current) => {
        const next = current + 1;
        if (next < frames.length) {
          return next;
        }
        return action.loop ? 0 : current;
      });
    }, 220);

    return () => window.clearInterval(timer);
  }, [action.actionKey, action.loop, frames.length]);

  const style = useMemo(() => frameToStyle(frame), [frame]);

  return (
    <div className="sprite-shell" aria-label={`当前动作 ${action.displayName}`}>
      <div className="sprite-shadow" />
      {isGeneratedSprite(action.spriteUrl) ? (
        <img className="generated-sprite" src={action.spriteUrl} alt={`${action.displayName} sprite sheet`} />
      ) : (
        <div className="pixel-pet" style={style}>
          <div className="pet-tail" />
          <div className="pet-ear pet-ear-left" />
          <div className="pet-ear pet-ear-right" />
          <div className="pet-body">
            <div className={`pet-eye pet-eye-left eye-${frame.eyeMode}`} />
            <div className={`pet-eye pet-eye-right eye-${frame.eyeMode}`} />
            <div className={`pet-mouth mouth-${frame.mouthMode}`} />
            <div className="pet-cheek pet-cheek-left" />
            <div className="pet-cheek pet-cheek-right" />
          </div>
          {frame.accent ? <span className={`pet-accent accent-${frame.accent}`}>{accentText(frame.accent)}</span> : null}
          {!muted && action.actionKey === "speak" ? <span className="speech-bubble">...</span> : null}
        </div>
      )}
      <div className="sprite-meta">
        <span>{action.displayName}</span>
        <small>{frames.length} frame sprite sheet</small>
      </div>
    </div>
  );
}

function isGeneratedSprite(spriteUrl: string): boolean {
  return spriteUrl.startsWith("data:image/") || spriteUrl.startsWith("http://") || spriteUrl.startsWith("https://");
}

function frameToStyle(frame: PixelFrame): CSSProperties {
  return {
    "--body-y": `${frame.bodyOffsetY}px`,
    "--body-scale-x": String(frame.bodyScaleX),
    "--body-scale-y": String(frame.bodyScaleY),
    "--ear-tilt": `${frame.earTilt}deg`,
    "--tail-tilt": `${frame.tailTilt}deg`
  } as CSSProperties;
}

function accentText(accent: PixelFrame["accent"]): string {
  switch (accent) {
    case "zzz":
      return "Zzz";
    case "spark":
      return "*";
    case "sweat":
      return "'";
    case "question":
      return "?";
    default:
      return "";
  }
}
