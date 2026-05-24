import { useEffect, useMemo, useState } from "react";
import { createAdapters } from "./adapters";
import { readFileAsDataUrl } from "./adapters/imageGen";
import { ActionControls } from "./components/ActionControls";
import { CommandBox } from "./components/CommandBox";
import { FirstRun } from "./components/FirstRun";
import { PetStage } from "./components/PetStage";
import { SettingsPanel } from "./components/SettingsPanel";
import { findActionByKey } from "./domain/actions";
import {
  applyParsedIntent,
  beginLearning,
  createReadyState,
  failLearning,
  finishLearning,
  initialPetMachineState
} from "./domain/stateMachine";
import type { ParsedIntent, PetMachineState, PetSnapshot, PixelPet } from "./domain/types";
import { defaultSnapshot, LocalStoragePetStore, removeCustomActions } from "./storage/petStore";

function App() {
  const store = useMemo(() => new LocalStoragePetStore(), []);
  const [snapshot, setSnapshot] = useState<PetSnapshot>(() => store.load());
  const [machine, setMachine] = useState<PetMachineState>(() =>
    snapshot.pet ? createReadyState(snapshot.activeActionKey) : initialPetMachineState
  );
  const [isCreating, setIsCreating] = useState(false);

  const adapters = useMemo(() => createAdapters(snapshot.settings.adapterMode), [snapshot.settings.adapterMode]);
  const pet = snapshot.pet;
  const activeAction = pet
    ? findActionByKey(pet.actions, machine.activeActionKey) ?? findActionByKey(pet.actions, "idle") ?? pet.actions[0]
    : undefined;

  useEffect(() => {
    store.save(snapshot);
  }, [snapshot, store]);

  async function createPetFromFile(file: File, petName: string) {
    setIsCreating(true);
    setMachine({ ...initialPetMachineState, message: "正在读取参考图..." });

    try {
      const imageDataUrl = await readFileAsDataUrl(file);
      setMachine({ ...initialPetMachineState, message: "正在生成像素角色..." });
      const petShell = await adapters.imageGen.createPixelPetFromReference({
        imageDataUrl,
        fileName: file.name,
        petName
      });
      const petWithoutActions: PixelPet = {
        ...petShell,
        actions: []
      };
      setMachine({ ...initialPetMachineState, message: "正在生成基础动作库..." });
      const actions = await adapters.actionPackGenerator.generateBaseActions(petWithoutActions);
      const createdPet: PixelPet = {
        ...petWithoutActions,
        actions
      };

      setSnapshot({
        pet: createdPet,
        activeActionKey: "idle",
        settings: snapshot.settings
      });
      setMachine(createReadyState("idle"));
    } catch {
      setMachine({ status: "error", activeActionKey: "idle", message: "创建失败，请换一张图片再试。" });
    } finally {
      setIsCreating(false);
    }
  }

  async function handleCommand(text: string) {
    if (!pet) {
      return;
    }

    const intent = adapters.intentParser.parse(text, pet.actions);
    if (intent.intent === "learn_new_action") {
      await learnNewAction(intent);
      return;
    }

    const nextState = applyParsedIntent(machine, pet, intent);
    setMachine(nextState);
    setSnapshot((current) => ({
      ...current,
      activeActionKey: nextState.activeActionKey
    }));
  }

  async function learnNewAction(intent: Extract<ParsedIntent, { intent: "learn_new_action" }>) {
    if (!pet) {
      return;
    }

    setMachine((current) => beginLearning(current, intent));

    try {
      await wait(180);
      setMachine((current) => ({ ...current, status: "learning", message: "正在观察你的意思..." }));
      await wait(180);
      setMachine((current) => ({ ...current, status: "learning", message: "正在试着摆出这个动作..." }));

      const actionPack = await adapters.actionPackGenerator.generateNewActionPack({
        pet,
        description: intent.actionDescription,
        userTrigger: intent.rawText,
        suggestedDisplayName: intent.suggestedDisplayName,
        suggestedActionKey: intent.suggestedActionKey
      });

      setSnapshot((current) => {
        if (!current.pet) {
          return current;
        }

        const updatedPet = {
          ...current.pet,
          actions: [...current.pet.actions, actionPack]
        };

        return {
          ...current,
          pet: updatedPet,
          activeActionKey: actionPack.actionKey
        };
      });
      setMachine((current) => finishLearning(current, actionPack.actionKey));
    } catch {
      setMachine((current) => failLearning(current));
    }
  }

  function switchAction(actionKey: string) {
    if (!pet) {
      return;
    }
    const intent: ParsedIntent = {
      intent: "set_action",
      actionKey,
      rawText: actionKey,
      confidence: 1
    };
    const nextState = applyParsedIntent(machine, pet, intent);
    setMachine(nextState);
    setSnapshot((current) => ({ ...current, activeActionKey: nextState.activeActionKey }));
  }

  function updateSnapshot(nextSnapshot: PetSnapshot) {
    setSnapshot(nextSnapshot);
    if (!nextSnapshot.pet) {
      setMachine(initialPetMachineState);
      return;
    }
    setMachine(createReadyState(nextSnapshot.activeActionKey));
  }

  if (!pet || !activeAction) {
    return <FirstRun isCreating={isCreating} onCreate={(input) => void createPetFromFile(input.file, input.petName)} />;
  }

  const customActionCount = pet.actions.filter((action) => action.type === "custom").length;

  return (
    <main className="app-shell">
      <section className="main-workspace">
        <PetStage
          pet={pet}
          action={activeAction}
          message={machine.message}
          muted={snapshot.settings.muted}
          isLearning={machine.status === "learning"}
        />
        <CommandBox disabled={machine.status === "learning"} modeNotice={adapters.modeNotice} onSubmit={(text) => void handleCommand(text)} />
      </section>
      <section className="side-workspace">
        <ActionControls
          actions={pet.actions}
          activeActionKey={machine.activeActionKey}
          disabled={machine.status === "learning"}
          onAction={switchAction}
        />
        <SettingsPanel
          settings={snapshot.settings}
          customActionCount={customActionCount}
          onSettingsChange={(settings) => setSnapshot((current) => ({ ...current, settings }))}
          onUploadNew={(file) => void createPetFromFile(file, pet.name)}
          onClearCustomActions={() => updateSnapshot(removeCustomActions(snapshot))}
          onResetPet={() => updateSnapshot(defaultSnapshot)}
        />
      </section>
    </main>
  );
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export default App;
