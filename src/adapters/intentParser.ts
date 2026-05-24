import { getBaseActionMeta } from "../domain/actions";
import type { ActionPack, ParsedIntent } from "../domain/types";

export interface IntentParserAdapter {
  parse(text: string, actions: ActionPack[]): ParsedIntent;
}

const chineseActionWords: Array<[string, string]> = [
  ["趴", "lie"],
  ["躺", "lie"],
  ["坐", "sit"],
  ["睡", "sleep"],
  ["困", "sleep"],
  ["开心", "happy"],
  ["高兴", "happy"],
  ["快乐", "happy"],
  ["听", "listen"],
  ["说", "speak"],
  ["讲话", "speak"],
  ["惊讶", "surprise"],
  ["震惊", "surprise"],
  ["吓", "surprise"],
  ["待机", "idle"],
  ["别动", "idle"]
];

const learnHints = ["能不能", "学", "假装", "装", "像", "来一个", "表演", "摆出"];
const semanticKeywords = [
  "委屈",
  "可怜",
  "老板",
  "无语",
  "白眼",
  "装死",
  "倒下",
  "崩溃",
  "打工人",
  "害羞",
  "脸红",
  "生气",
  "愤怒",
  "跳舞",
  "撒娇",
  "wronged",
  "speechless",
  "roll",
  "dead",
  "collapse",
  "shy",
  "dance"
];

export function normalizeCommand(text: string): string {
  return text.trim().toLowerCase().replace(/[，。！？!?.,]/g, " ").replace(/\s+/g, " ");
}

export function createActionKeyFromDescription(description: string, existingKeys: string[]): string {
  const dictionary: Array<[RegExp, string]> = [
    [/委屈|可怜|被老板骂/, "wronged"],
    [/无语|翻白眼|白眼/, "speechless_roll_eyes"],
    [/装死|倒下/, "play_dead"],
    [/崩溃|打工人/, "workday_collapse"],
    [/害羞|脸红/, "shy_blush"],
    [/生气|愤怒/, "angry_pout"],
    [/跳舞|舞/, "dance"],
    [/撒娇/, "cute_beg"]
  ];
  const normalized = normalizeCommand(description);
  const englishSlug = normalized
    .replace(/[^a-z0-9\s_-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4)
    .join("_");
  const dictionarySlug = dictionary.find(([pattern]) => pattern.test(description))?.[1];
  const base = dictionarySlug ?? englishSlug ?? "learned_action";
  let candidate = base.startsWith("custom_") ? base : `custom_${base}`;
  let suffix = 2;

  while (existingKeys.includes(candidate)) {
    candidate = `${base}_${suffix}`.startsWith("custom_") ? `${base}_${suffix}` : `custom_${base}_${suffix}`;
    suffix += 1;
  }

  return candidate;
}

export function createDisplayNameFromDescription(description: string): string {
  const compact = description
    .replace(/你|能不能|可以|帮我|一下|吧|吗|么|学|假装|装成|装/g, "")
    .replace(/[，。！？!?.,]/g, "")
    .trim();

  if (!compact) {
    return "新动作";
  }

  return compact.length > 10 ? compact.slice(0, 10) : compact;
}

function matchesAction(text: string, action: ActionPack): boolean {
  const normalized = normalizeCommand(text);
  const searchable = [
    action.actionKey,
    action.displayName,
    action.userTrigger ?? "",
    action.description,
    ...action.aliases
  ]
    .filter(Boolean)
    .map((value) => normalizeCommand(value));

  if (searchable.some((value) => value.length > 0 && (normalized.includes(value) || value.includes(normalized)))) {
    return true;
  }

  const commandTokens = extractSemanticTokens(normalized);
  if (commandTokens.length === 0) {
    return false;
  }

  const actionTokens = searchable.flatMap(extractSemanticTokens);
  return commandTokens.some((token) => actionTokens.includes(token));
}

function extractSemanticTokens(text: string): string[] {
  return semanticKeywords.filter((keyword) => text.includes(keyword));
}

export class MockIntentParserAdapter implements IntentParserAdapter {
  parse(text: string, actions: ActionPack[]): ParsedIntent {
    const normalized = normalizeCommand(text);

    if (!normalized) {
      return {
        intent: "noop",
        rawText: text,
        reason: "我没有听清楚，可以再说一次。",
        confidence: 0.2
      };
    }

    const existingAction = actions.find((action) => matchesAction(normalized, action));
    if (existingAction) {
      return {
        intent: "set_action",
        actionKey: existingAction.actionKey,
        rawText: text,
        confidence: existingAction.type === "custom" ? 0.92 : 0.88
      };
    }

    const baseMeta = getBaseActionMeta();
    const keywordMatch = chineseActionWords.find(([keyword]) => normalized.includes(keyword));
    if (keywordMatch) {
      return {
        intent: "set_action",
        actionKey: keywordMatch[1],
        rawText: text,
        confidence: 0.82
      };
    }

    const englishBase = Object.entries(baseMeta).find(([key, meta]) => {
      return normalized.includes(key) || meta.aliases.some((alias) => normalized.includes(normalizeCommand(alias)));
    });

    if (englishBase) {
      return {
        intent: "set_action",
        actionKey: englishBase[0],
        rawText: text,
        confidence: 0.8
      };
    }

    const shouldLearn = learnHints.some((hint) => normalized.includes(hint)) || normalized.length >= 4;

    if (shouldLearn) {
      return {
        intent: "learn_new_action",
        actionDescription: text.trim(),
        suggestedDisplayName: createDisplayNameFromDescription(text),
        suggestedActionKey: createActionKeyFromDescription(
          text,
          actions.map((action) => action.actionKey)
        ),
        rawText: text,
        confidence: 0.72
      };
    }

    return {
      intent: "noop",
      rawText: text,
      reason: "这个指令太短了，我还不知道要做什么。",
      confidence: 0.3
    };
  }
}

export class RealtimeIntentParserStub implements IntentParserAdapter {
  private readonly fallback = new MockIntentParserAdapter();

  parse(text: string, actions: ActionPack[]): ParsedIntent {
    return this.fallback.parse(text, actions);
  }
}
