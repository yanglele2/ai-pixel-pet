import type { ActionPack, PetSettings, PetSnapshot, PixelFrame, PixelPet } from "../domain/types";

const STORAGE_KEY = "ai-pixel-pet.snapshot.v1";

export const defaultSettings: PetSettings = {
  adapterMode: import.meta.env.VITE_OPENAI_REALTIME_ENABLED === "true" ? "realtime" : "mock",
  muted: false
};

export const defaultSnapshot: PetSnapshot = {
  pet: null,
  activeActionKey: "idle",
  settings: defaultSettings
};

export interface PetStore {
  load(): PetSnapshot;
  save(snapshot: PetSnapshot): void;
  clear(): void;
}

export class LocalStoragePetStore implements PetStore {
  constructor(private readonly storage: Storage = window.localStorage) {}

  load(): PetSnapshot {
    const raw = this.storage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaultSnapshot;
    }

    try {
      const parsed = JSON.parse(raw) as unknown;
      if (isPetSnapshot(parsed)) {
        return parsed;
      }
    } catch {
      return defaultSnapshot;
    }

    return defaultSnapshot;
  }

  save(snapshot: PetSnapshot): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }

  clear(): void {
    this.storage.removeItem(STORAGE_KEY);
  }
}

export function removeCustomActions(snapshot: PetSnapshot): PetSnapshot {
  if (!snapshot.pet) {
    return snapshot;
  }

  const baseActions = snapshot.pet.actions.filter((action) => action.type === "base");
  return {
    ...snapshot,
    activeActionKey: "idle",
    pet: {
      ...snapshot.pet,
      actions: baseActions
    }
  };
}

function isPetSnapshot(value: unknown): value is PetSnapshot {
  if (!isRecord(value)) {
    return false;
  }

  const settings = value.settings;
  const activeActionKey = value.activeActionKey;

  return (
    (value.pet === null || isPixelPet(value.pet)) &&
    typeof activeActionKey === "string" &&
    isRecord(settings) &&
    (settings.adapterMode === "mock" || settings.adapterMode === "realtime") &&
    typeof settings.muted === "boolean"
  );
}

function isPixelPet(value: unknown): value is PixelPet {
  return (
    isRecord(value) &&
    typeof value.petId === "string" &&
    typeof value.name === "string" &&
    typeof value.referenceImageDataUrl === "string" &&
    typeof value.basePrompt === "string" &&
    value.style === "cute pixel art" &&
    Array.isArray(value.actions) &&
    value.actions.every(isActionPack) &&
    typeof value.createdAt === "string"
  );
}

function isActionPack(value: unknown): value is ActionPack {
  return (
    isRecord(value) &&
    typeof value.actionKey === "string" &&
    (value.type === "base" || value.type === "custom") &&
    typeof value.displayName === "string" &&
    typeof value.description === "string" &&
    typeof value.spriteUrl === "string" &&
    Array.isArray(value.frames) &&
    value.frames.every(isPixelFrame) &&
    typeof value.loop === "boolean" &&
    Array.isArray(value.aliases) &&
    value.aliases.every((alias) => typeof alias === "string") &&
    typeof value.createdAt === "string"
  );
}

function isPixelFrame(value: unknown): value is PixelFrame {
  return (
    isRecord(value) &&
    typeof value.frameId === "string" &&
    typeof value.bodyOffsetY === "number" &&
    typeof value.bodyScaleX === "number" &&
    typeof value.bodyScaleY === "number" &&
    typeof value.earTilt === "number" &&
    typeof value.tailTilt === "number"
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
