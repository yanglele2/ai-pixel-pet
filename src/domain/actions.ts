import { BASE_ACTION_KEYS, type ActionPack, type BaseActionKey, type PixelFrame } from "./types";

const baseActionMeta: Record<BaseActionKey, { displayName: string; description: string; aliases: string[]; loop: boolean }> = {
  idle: {
    displayName: "待机",
    description: "轻微呼吸和摇尾巴，保持可爱的待机状态。",
    aliases: ["待机", "站着", "正常", "idle", "别动", "休息一下"],
    loop: true
  },
  listen: {
    displayName: "倾听",
    description: "耳朵动起来，眼睛看向用户，像在认真听。",
    aliases: ["听", "倾听", "听我说", "listen", "认真听"],
    loop: true
  },
  speak: {
    displayName: "说话",
    description: "嘴巴两帧循环，像在回应用户。",
    aliases: ["说话", "讲话", "回应", "speak", "说点什么"],
    loop: true
  },
  sit: {
    displayName: "坐下",
    description: "坐姿，尾巴轻轻摆动。",
    aliases: ["坐", "坐下", "坐好", "sit"],
    loop: false
  },
  lie: {
    displayName: "趴下",
    description: "趴在桌面上，身体压低。",
    aliases: ["趴", "趴下", "躺下", "lie", "趴着"],
    loop: false
  },
  happy: {
    displayName: "开心",
    description: "开心地跳一下并摇尾巴。",
    aliases: ["开心", "高兴", "快乐", "happy", "开心一点", "笑一下"],
    loop: true
  },
  sleep: {
    displayName: "睡觉",
    description: "闭眼睡觉，冒出 Zzz。",
    aliases: ["睡", "睡觉", "困了", "sleep", "休眠"],
    loop: true
  },
  surprise: {
    displayName: "惊讶",
    description: "眼睛变大，身体轻轻抖一下。",
    aliases: ["惊讶", "吓一跳", "震惊", "surprise", "惊喜"],
    loop: false
  }
};

const frame = (
  frameId: string,
  values: Omit<PixelFrame, "frameId">
): PixelFrame => ({
  frameId,
  ...values
});

export function createFramesForAction(actionKey: string): PixelFrame[] {
  const common = {
    bodyScaleX: 1,
    bodyScaleY: 1,
    eyeMode: "open" as const,
    mouthMode: "small" as const,
    accent: undefined
  };

  switch (actionKey) {
    case "listen":
      return [0, 1, 2, 3, 4, 5].map((index) =>
        frame(`listen-${index}`, {
          ...common,
          bodyOffsetY: index % 2,
          earTilt: index % 2 === 0 ? -10 : 10,
          tailTilt: -4,
          eyeMode: "side"
        })
      );
    case "speak":
      return [0, 1, 2, 3].map((index) =>
        frame(`speak-${index}`, {
          ...common,
          bodyOffsetY: 0,
          earTilt: 0,
          tailTilt: index % 2 === 0 ? -10 : 8,
          mouthMode: index % 2 === 0 ? "talk" : "small"
        })
      );
    case "sit":
      return [0, 1, 2, 3].map((index) =>
        frame(`sit-${index}`, {
          ...common,
          bodyOffsetY: 4,
          bodyScaleY: 0.92,
          earTilt: -4,
          tailTilt: index % 2 === 0 ? 18 : 6
        })
      );
    case "lie":
      return [0, 1, 2, 3, 4].map((index) =>
        frame(`lie-${index}`, {
          ...common,
          bodyOffsetY: 14,
          bodyScaleX: 1.26,
          bodyScaleY: 0.62,
          earTilt: -12,
          tailTilt: index % 2 === 0 ? 2 : -8,
          mouthMode: "flat"
        })
      );
    case "happy":
      return [0, 1, 2, 3, 4, 5].map((index) =>
        frame(`happy-${index}`, {
          ...common,
          bodyOffsetY: index % 3 === 1 ? -10 : 0,
          bodyScaleY: index % 3 === 1 ? 1.04 : 0.98,
          earTilt: index % 2 === 0 ? -8 : 8,
          tailTilt: index % 2 === 0 ? -20 : 24,
          eyeMode: "happy",
          mouthMode: "smile",
          accent: index % 3 === 1 ? "spark" : undefined
        })
      );
    case "sleep":
      return [0, 1, 2, 3, 4, 5].map((index) =>
        frame(`sleep-${index}`, {
          ...common,
          bodyOffsetY: 13 + (index % 2),
          bodyScaleX: 1.2,
          bodyScaleY: 0.66,
          earTilt: -16,
          tailTilt: -10,
          eyeMode: "sleep",
          mouthMode: "none",
          accent: "zzz"
        })
      );
    case "surprise":
      return [0, 1, 2, 3].map((index) =>
        frame(`surprise-${index}`, {
          ...common,
          bodyOffsetY: index % 2 === 0 ? -4 : 0,
          bodyScaleX: 0.96,
          bodyScaleY: 1.06,
          earTilt: index % 2 === 0 ? -18 : 18,
          tailTilt: index % 2 === 0 ? 28 : -22,
          eyeMode: "wide",
          mouthMode: "wow",
          accent: "question"
        })
      );
    case "idle":
    default:
      return [0, 1, 2, 3, 4, 5].map((index) =>
        frame(`idle-${index}`, {
          ...common,
          bodyOffsetY: index % 3 === 1 ? -2 : 0,
          bodyScaleY: index % 3 === 1 ? 1.02 : 1,
          earTilt: index % 2 === 0 ? -2 : 2,
          tailTilt: index % 2 === 0 ? -8 : 10
        })
      );
  }
}

export function createBaseActionPack(actionKey: BaseActionKey): ActionPack {
  const meta = baseActionMeta[actionKey];

  return {
    actionKey,
    type: "base",
    displayName: meta.displayName,
    description: meta.description,
    spriteUrl: `mock://sprites/base/${actionKey}.sprite-sheet`,
    frames: createFramesForAction(actionKey),
    loop: meta.loop,
    aliases: [...meta.aliases, actionKey],
    createdAt: new Date().toISOString()
  };
}

export function createBaseActionLibrary(): ActionPack[] {
  return BASE_ACTION_KEYS.map(createBaseActionPack);
}

export function findActionByKey(actions: ActionPack[], actionKey: string): ActionPack | undefined {
  return actions.find((action) => action.actionKey === actionKey);
}

export function getBaseActionMeta(): Record<BaseActionKey, { displayName: string; description: string; aliases: string[]; loop: boolean }> {
  return baseActionMeta;
}
