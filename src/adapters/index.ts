import { MockActionPackGeneratorAdapter, RealActionPackGeneratorAdapter } from "./actionPackGenerator";
import { MockImageGenAdapter, RealImageGenAdapter } from "./imageGen";
import { MockIntentParserAdapter, RealtimeIntentParserStub } from "./intentParser";
import type { AdapterMode } from "../domain/types";
import { getOpenAIProxyConfig } from "./openaiProxy";

export function createAdapters(mode: AdapterMode) {
  const realtimeEnabled = import.meta.env.VITE_OPENAI_REALTIME_ENABLED === "true";

  if (mode === "realtime" && realtimeEnabled) {
    const proxyConfig = getOpenAIProxyConfig();
    return {
      imageGen: new RealImageGenAdapter(proxyConfig),
      actionPackGenerator: new RealActionPackGeneratorAdapter(proxyConfig),
      intentParser: new RealtimeIntentParserStub(),
      modeNotice: "Realtime mode: OpenAI proxy is enabled; failed API calls fall back to deterministic mocks."
    };
  }

  return {
    imageGen: new MockImageGenAdapter(),
    actionPackGenerator: new MockActionPackGeneratorAdapter(),
    intentParser: new MockIntentParserAdapter(),
    modeNotice:
      mode === "realtime"
        ? "Realtime keys are not configured, so this run is using the deterministic mock parser."
        : "Mock mode: no paid API calls are made."
  };
}
