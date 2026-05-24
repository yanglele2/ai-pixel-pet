import { describe, expect, it } from "vitest";
import { createBaseActionLibrary } from "./actions";
import { applyParsedIntent, createReadyState } from "./stateMachine";
import type { PixelPet } from "./types";

const pet: PixelPet = {
  petId: "pet_test",
  name: "像素小狗",
  referenceImageDataUrl: "data:image/png;base64,test",
  basePrompt: "cute pixel art puppy",
  style: "cute pixel art",
  actions: createBaseActionLibrary(),
  createdAt: "2026-05-24T00:00:00.000Z"
};

describe("pet state machine", () => {
  it("switches to known base actions deterministically", () => {
    const nextState = applyParsedIntent(createReadyState(), pet, {
      intent: "set_action",
      actionKey: "sleep",
      rawText: "睡觉",
      confidence: 1
    });

    expect(nextState.status).toBe("ready");
    expect(nextState.activeActionKey).toBe("sleep");
    expect(nextState.message).toContain("睡觉");
  });

  it("enters learning state when a set_action references a missing action", () => {
    const nextState = applyParsedIntent(createReadyState(), pet, {
      intent: "set_action",
      actionKey: "custom_wronged",
      rawText: "装委屈",
      confidence: 0.5
    });

    expect(nextState.status).toBe("learning");
    expect(nextState.message).toBe("我还不会这个动作，我学一下。");
  });
});
