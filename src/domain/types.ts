export const BASE_ACTION_KEYS = [
  "idle",
  "listen",
  "speak",
  "sit",
  "lie",
  "happy",
  "sleep",
  "surprise"
] as const;

export type BaseActionKey = (typeof BASE_ACTION_KEYS)[number];
export type ActionKind = "base" | "custom";
export type AdapterMode = "mock" | "realtime";

export interface PixelFrame {
  frameId: string;
  bodyOffsetY: number;
  bodyScaleX: number;
  bodyScaleY: number;
  eyeMode: "open" | "blink" | "happy" | "sleep" | "wide" | "side" | "up";
  mouthMode: "none" | "small" | "talk" | "smile" | "flat" | "wow";
  earTilt: number;
  tailTilt: number;
  accent?: "zzz" | "spark" | "sweat" | "question";
}

export interface ActionPack {
  actionKey: string;
  type: ActionKind;
  displayName: string;
  userTrigger?: string;
  description: string;
  spriteUrl: string;
  frames: PixelFrame[];
  loop: boolean;
  aliases: string[];
  createdAt: string;
}

export interface PixelPet {
  petId: string;
  name: string;
  referenceImageDataUrl: string;
  generatedImageDataUrl?: string;
  basePrompt: string;
  style: "cute pixel art";
  actions: ActionPack[];
  createdAt: string;
}

export interface PetSettings {
  adapterMode: AdapterMode;
  muted: boolean;
}

export interface PetSnapshot {
  pet: PixelPet | null;
  activeActionKey: string;
  settings: PetSettings;
}

export type ParsedIntent =
  | {
      intent: "set_action";
      actionKey: string;
      rawText: string;
      confidence: number;
    }
  | {
      intent: "learn_new_action";
      actionDescription: string;
      suggestedDisplayName: string;
      suggestedActionKey: string;
      rawText: string;
      confidence: number;
    }
  | {
      intent: "noop";
      rawText: string;
      reason: string;
      confidence: number;
    };

export type PetStatus = "empty" | "ready" | "learning" | "error";

export interface PetMachineState {
  status: PetStatus;
  activeActionKey: string;
  message: string;
  lastIntent?: ParsedIntent;
}
