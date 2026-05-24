import { describe, expect, it } from "vitest";
import { MockActionPackGeneratorAdapter } from "./actionPackGenerator";
import { MockIntentParserAdapter } from "./intentParser";
import { createBaseActionLibrary } from "../domain/actions";
import type { PixelPet } from "../domain/types";

const parser = new MockIntentParserAdapter();

describe("MockIntentParserAdapter", () => {
  it("maps natural language to a base action key", () => {
    const intent = parser.parse("你趴下吧", createBaseActionLibrary());

    expect(intent).toMatchObject({
      intent: "set_action",
      actionKey: "lie"
    });
  });

  it("detects unknown action requests as learnable actions", () => {
    const intent = parser.parse("你能不能像被老板骂了一样委屈", createBaseActionLibrary());

    expect(intent.intent).toBe("learn_new_action");
    if (intent.intent === "learn_new_action") {
      expect(intent.suggestedActionKey).toContain("wronged");
      expect(intent.actionDescription).toContain("委屈");
    }
  });

  it("replays a learned custom action from a similar later command", async () => {
    const actions = createBaseActionLibrary();
    const pet: PixelPet = {
      petId: "pet_test",
      name: "像素小狗",
      referenceImageDataUrl: "data:image/png;base64,test",
      basePrompt: "cute pixel art puppy",
      style: "cute pixel art",
      actions,
      createdAt: "2026-05-24T00:00:00.000Z"
    };
    const generator = new MockActionPackGeneratorAdapter();
    const customAction = await generator.generateNewActionPack({
      pet,
      description: "像被老板骂了一样委屈地缩成一团",
      userTrigger: "你能不能像被老板骂了一样委屈"
    });

    const replayIntent = parser.parse("装委屈一下", [...actions, customAction]);

    expect(replayIntent).toMatchObject({
      intent: "set_action",
      actionKey: customAction.actionKey
    });
  });
});
