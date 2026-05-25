# 会学习动作的 AI 像素桌宠

Local P0+P1 MVP for an AI pixel desktop pet. The current build is a full web demo with an Electron/Tauri-compatible boundary and desktop-shell stubs. It runs without paid API calls by default.

## Commands

```bash
npm install
npm run dev
npm run dev:api
npm run typecheck
npm run build
npm test
```

## What Works In This MVP

P0:
- Upload a reference image and create a pixel pet.
- Mock generation of the pet identity and base 4-8 frame sprite action packs.
- Base action keys in code and UI: `idle`, `listen`, `speak`, `sit`, `lie`, `happy`, `sleep`, `surprise`.
- Button controls and command controls go through the same deterministic state machine.
- Mock voice button sends deterministic sample commands into the same parser.
- Settings panel includes mock/realtime toggle, mute, upload new image, and clear custom actions.
- Custom actions and settings persist through `localStorage`.
- Web shell supports drag movement and exposes a desktop bridge stub.

P1:
- Unknown commands become `learn_new_action` intents.
- The pet says `我还不会这个动作，我学一下。`
- The mock `generate_new_action_pack` adapter creates a custom action pack with 4-8 placeholder frames.
- The custom action is saved to the pet action library, played immediately, and later reused through keyword overlap.

## Architecture

```text
src/
  adapters/
    imageGen.ts              mock image-to-pet adapter + real stub
    intentParser.ts          deterministic text/realtime intent adapter
    actionPackGenerator.ts   mock base/custom action-pack generator + real stub
    index.ts                 adapter selection and env-gated fallback
  components/
    FirstRun.tsx             upload -> create pet flow
    PetStage.tsx             draggable sticker-like stage
    SpriteAnimator.tsx       4-8 frame sprite placeholder renderer
    ActionControls.tsx       base/custom action buttons
    CommandBox.tsx           text and mock voice command entry
    SettingsPanel.tsx        adapter, mute, upload, clear controls
  desktop/
    desktopBridge.ts         isolated Electron/Tauri-compatible stub
  domain/
    types.ts                 action, pet, intent, settings model
    actions.ts               base action library and frame presets
    stateMachine.ts          deterministic state transitions
  storage/
    petStore.ts              localStorage persistence and cleanup helpers
```

The renderer owns playback and state. Adapters own generation and interpretation. The desktop shell is intentionally isolated so a later Electron/Tauri wrapper can call `desktopBridge` without changing pet logic.

## Adapter Boundary

The app has three adapter contracts:

- `ImageGenAdapter`: creates a pixel pet identity from an uploaded reference image.
- `IntentParserAdapter`: converts text or realtime speech transcript into `set_action`, `learn_new_action`, or `noop`.
- `ActionPackGeneratorAdapter`: creates base action packs and new custom action packs.

Default behavior can run fully with mocks, but `.env.local` can enable the local OpenAI proxy:

```bash
VITE_OPENAI_REALTIME_ENABLED=true
VITE_OPENAI_API_BASE=http://127.0.0.1:8787
OPENAI_IMAGE_MODEL=gpt-image-2
OPENAI_IMAGE_QUALITY=low
OPENAI_REALTIME_MODEL=gpt-realtime-mini-2025-12-15
```

Run `npm run dev:api` alongside `npm run dev` for real API-backed image generation and Realtime session creation. The browser never receives `OPENAI_API_KEY`; the local proxy reads it from `.env.local`. The app still starts in mock mode by default; switch Settings to Realtime when you want to call the proxy. If an API call fails, the UI falls back to deterministic mock behavior.

## Data Model

```ts
interface PixelPet {
  petId: string;
  name: string;
  referenceImageDataUrl: string;
  basePrompt: string;
  style: "cute pixel art";
  actions: ActionPack[];
  createdAt: string;
}

interface ActionPack {
  actionKey: string;
  type: "base" | "custom";
  displayName: string;
  userTrigger?: string;
  description: string;
  spriteUrl: string;
  frames: PixelFrame[];
  loop: boolean;
  aliases: string[];
  createdAt: string;
}
```

`spriteUrl` may be a mock sprite-sheet URI or a generated image data URL returned by the OpenAI proxy. The actual playback metadata remains lightweight `PixelFrame` placeholders, preserving the intended 4-8 frame sprite-sheet model without video.

## P0 / P1 / P2 Split

P0 is the stable local demo: upload, generate mock pet, base actions, command parsing, action switching, settings, drag-style web shell, and persistence.

P1 is learning: unknown action detection, cute learning copy, mock action-pack generation, saved custom actions, and later replay from similar expressions.

P2 is productization: real desktop transparent always-on-top shell, real ImageGen/Realtime adapters, multiple pets, action marketplace, emotion modes, memory, and creator tooling.

## Known Limitations

- The desktop transparent always-on-top behavior is a stub, not an Electron/Tauri implementation.
- Realtime and ImageGen are env-gated through the local proxy and fall back to mocks on API failure.
- Generated sprite sheets are displayed as image assets; per-frame slicing is still modeled by metadata rather than true PNG sequence playback.
