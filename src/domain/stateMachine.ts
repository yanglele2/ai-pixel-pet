import { findActionByKey } from "./actions";
import type { ParsedIntent, PetMachineState, PixelPet } from "./types";

export const initialPetMachineState: PetMachineState = {
  status: "empty",
  activeActionKey: "idle",
  message: "上传一张参考图，创建你的像素桌宠。"
};

export function createReadyState(activeActionKey = "idle"): PetMachineState {
  return {
    status: "ready",
    activeActionKey,
    message: "我在这里。你可以点动作按钮，也可以输入一句指令。"
  };
}

export function applyParsedIntent(
  state: PetMachineState,
  pet: PixelPet,
  intent: ParsedIntent
): PetMachineState {
  if (intent.intent === "noop") {
    return {
      ...state,
      status: "ready",
      message: intent.reason,
      lastIntent: intent
    };
  }

  if (intent.intent === "set_action") {
    const action = findActionByKey(pet.actions, intent.actionKey);

    if (!action) {
      return {
        ...state,
        status: "learning",
        message: "我还不会这个动作，我学一下。",
        lastIntent: {
          intent: "learn_new_action",
          actionDescription: intent.rawText,
          suggestedDisplayName: intent.rawText,
          suggestedActionKey: `custom_${Date.now()}`,
          rawText: intent.rawText,
          confidence: 0.5
        }
      };
    }

    return {
      status: "ready",
      activeActionKey: action.actionKey,
      message: `${action.displayName}，收到。`,
      lastIntent: intent
    };
  }

  return {
    ...state,
    status: "learning",
    message: "我还不会这个动作，我学一下。",
    lastIntent: intent
  };
}

export function beginLearning(state: PetMachineState, intent: ParsedIntent): PetMachineState {
  return {
    ...state,
    status: "learning",
    message: "我还不会这个动作，我学一下。",
    lastIntent: intent
  };
}

export function finishLearning(state: PetMachineState, learnedActionKey: string): PetMachineState {
  return {
    ...state,
    status: "ready",
    activeActionKey: learnedActionKey,
    message: "学会啦！以后你再这样说，我就知道怎么做了。"
  };
}

export function failLearning(state: PetMachineState): PetMachineState {
  return {
    ...state,
    status: "error",
    message: "这个动作我刚刚没学好，要不要换个说法再教我一次？"
  };
}
