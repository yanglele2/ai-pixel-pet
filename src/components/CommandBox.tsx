import { Mic, Send } from "lucide-react";
import { FormEvent, useState } from "react";

interface CommandBoxProps {
  disabled: boolean;
  modeNotice: string;
  onSubmit(text: string): void;
}

const sampleVoiceCommands = ["你趴下吧", "开心一点", "你能不能像被老板骂了一样委屈"];

export function CommandBox({ disabled, modeNotice, onSubmit }: CommandBoxProps) {
  const [text, setText] = useState("");
  const [sampleIndex, setSampleIndex] = useState(0);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!text.trim()) {
      return;
    }
    onSubmit(text);
    setText("");
  }

  return (
    <form className="command-box" onSubmit={submit}>
      <label htmlFor="command-input">指令</label>
      <div className="command-row">
        <input
          id="command-input"
          value={text}
          disabled={disabled}
          onChange={(event) => setText(event.target.value)}
          placeholder="比如：你趴下吧 / 装委屈一下"
        />
        <button type="submit" disabled={disabled || !text.trim()} title="发送指令">
          <Send size={18} />
        </button>
        <button
          type="button"
          disabled={disabled}
          title="模拟语音指令"
          onClick={() => {
            const command = sampleVoiceCommands[sampleIndex % sampleVoiceCommands.length];
            setSampleIndex((current) => current + 1);
            onSubmit(command);
          }}
        >
          <Mic size={18} />
        </button>
      </div>
      <small>{modeNotice}</small>
    </form>
  );
}
