import { ImagePlus, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface FirstRunProps {
  isCreating: boolean;
  onCreate(input: { file: File; petName: string }): void;
}

export function FirstRun({ isCreating, onCreate }: FirstRunProps) {
  const [file, setFile] = useState<File | null>(null);
  const [petName, setPetName] = useState("像素小狗");
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <main className="first-run">
      <section className="creator-panel">
        <div className="brand-lockup">
          <div className="brand-mark">AI</div>
          <div>
            <h1>会学习动作的 AI 像素桌宠</h1>
            <p>上传参考图，创建一个能被你慢慢教会动作的像素小生命。</p>
          </div>
        </div>

        <label className="upload-zone">
          {previewUrl ? (
            <img src={previewUrl} alt="参考图预览" />
          ) : (
            <span className="upload-empty">
              <ImagePlus size={34} />
              上传一张参考图
            </span>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setFile(event.currentTarget.files?.[0] ?? null)}
          />
        </label>

        <label className="field">
          桌宠名字
          <input value={petName} onChange={(event) => setPetName(event.target.value)} placeholder="像素小狗" />
        </label>

        <button
          className="primary-button"
          type="button"
          disabled={!file || isCreating}
          onClick={() => {
            if (file) {
              onCreate({ file, petName });
            }
          }}
        >
          <Sparkles size={18} />
          {isCreating ? "正在生成基础动作库..." : "创建像素桌宠"}
        </button>
      </section>

      <aside className="promise-panel">
        <h2>第一版能力</h2>
        <ul>
          <li>基础动作：待机、倾听、说话、坐下、趴下、开心、睡觉、惊讶。</li>
          <li>未知动作会进入学习流程，生成 4-8 帧 mock sprite sheet。</li>
          <li>自定义动作会缓存，刷新后仍可复用。</li>
        </ul>
      </aside>
    </main>
  );
}
