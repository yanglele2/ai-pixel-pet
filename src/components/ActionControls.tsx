import type { ActionPack } from "../domain/types";

interface ActionControlsProps {
  actions: ActionPack[];
  activeActionKey: string;
  disabled: boolean;
  onAction(actionKey: string): void;
}

export function ActionControls({ actions, activeActionKey, disabled, onAction }: ActionControlsProps) {
  const baseActions = actions.filter((action) => action.type === "base");
  const customActions = actions.filter((action) => action.type === "custom");

  return (
    <section className="controls-panel">
      <h2>动作库</h2>
      <div className="action-grid" aria-label="基础动作">
        {baseActions.map((action) => (
          <button
            key={action.actionKey}
            type="button"
            disabled={disabled}
            className={action.actionKey === activeActionKey ? "selected" : ""}
            onClick={() => onAction(action.actionKey)}
          >
            <span>{action.displayName}</span>
            <small>{action.actionKey}</small>
          </button>
        ))}
      </div>
      <div className="custom-actions">
        <h3>学会的动作</h3>
        {customActions.length === 0 ? (
          <p>还没有自定义动作。试试输入“你能不能像很委屈一样缩起来”。</p>
        ) : (
          <div className="custom-list">
            {customActions.map((action) => (
              <button
                key={action.actionKey}
                type="button"
                disabled={disabled}
                className={action.actionKey === activeActionKey ? "selected" : ""}
                onClick={() => onAction(action.actionKey)}
              >
                <span>{action.displayName}</span>
                <small>{action.actionKey}</small>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
