import { describe, expect, it } from "vitest";
import { createBaseActionLibrary } from "../domain/actions";
import type { PetSnapshot } from "../domain/types";
import { LocalStoragePetStore, removeCustomActions } from "./petStore";

describe("LocalStoragePetStore", () => {
  it("persists and restores a pet snapshot", () => {
    const storage = window.localStorage;
    storage.clear();
    const store = new LocalStoragePetStore(storage);
    const snapshot: PetSnapshot = {
      activeActionKey: "idle",
      settings: { adapterMode: "mock", muted: true },
      pet: {
        petId: "pet_test",
        name: "像素小狗",
        referenceImageDataUrl: "data:image/png;base64,test",
        basePrompt: "cute pixel art puppy",
        style: "cute pixel art",
        actions: createBaseActionLibrary(),
        createdAt: "2026-05-24T00:00:00.000Z"
      }
    };

    store.save(snapshot);

    expect(store.load()).toEqual(snapshot);
  });

  it("removes custom actions without deleting base actions", () => {
    const baseActions = createBaseActionLibrary();
    const snapshot: PetSnapshot = {
      activeActionKey: "custom_wronged",
      settings: { adapterMode: "mock", muted: false },
      pet: {
        petId: "pet_test",
        name: "像素小狗",
        referenceImageDataUrl: "data:image/png;base64,test",
        basePrompt: "cute pixel art puppy",
        style: "cute pixel art",
        actions: [
          ...baseActions,
          {
            ...baseActions[0],
            actionKey: "custom_wronged",
            type: "custom",
            displayName: "委屈"
          }
        ],
        createdAt: "2026-05-24T00:00:00.000Z"
      }
    };

    const cleaned = removeCustomActions(snapshot);

    expect(cleaned.activeActionKey).toBe("idle");
    expect(cleaned.pet?.actions).toHaveLength(baseActions.length);
    expect(cleaned.pet?.actions.every((action) => action.type === "base")).toBe(true);
  });
});
