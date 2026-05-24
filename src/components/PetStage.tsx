import { Grip, MousePointer2 } from "lucide-react";
import { useRef, useState } from "react";
import { desktopShellBridge } from "../desktop/desktopBridge";
import type { ActionPack, PixelPet } from "../domain/types";
import { SpriteAnimator } from "./SpriteAnimator";

interface PetStageProps {
  pet: PixelPet;
  action: ActionPack;
  message: string;
  muted: boolean;
  isLearning: boolean;
}

export function PetStage({ pet, action, message, muted, isLearning }: PetStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ pointerX: number; pointerY: number; x: number; y: number } | null>(null);

  return (
    <section
      ref={stageRef}
      className="pet-stage"
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      onPointerMove={(event) => {
        if (!dragStart) {
          return;
        }
        setPosition({
          x: dragStart.x + event.clientX - dragStart.pointerX,
          y: dragStart.y + event.clientY - dragStart.pointerY
        });
      }}
      onPointerUp={() => setDragStart(null)}
      onPointerCancel={() => setDragStart(null)}
    >
      <div className="stage-toolbar">
        <button
          type="button"
          title="拖动桌宠"
          onPointerDown={(event) => {
            desktopShellBridge.beginDrag();
            setDragStart({ pointerX: event.clientX, pointerY: event.clientY, x: position.x, y: position.y });
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
        >
          <Grip size={16} />
        </button>
        <span>{desktopShellBridge.isAvailable ? "Desktop shell" : "Web demo shell"}</span>
      </div>

      <div className="pet-card">
        <div className="reference-chip">
          <img src={pet.referenceImageDataUrl} alt="参考图" />
          <span>{pet.name}</span>
        </div>
        <SpriteAnimator action={action} muted={muted} />
        <div className={`pet-message ${isLearning ? "learning" : ""}`}>
          {isLearning ? <MousePointer2 size={16} /> : null}
          <span>{message}</span>
        </div>
      </div>
    </section>
  );
}
