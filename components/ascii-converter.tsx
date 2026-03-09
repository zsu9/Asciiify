"use client";

import { ChangeEvent, DragEvent, useMemo, useState } from "react";
import {
  AsciiOptions,
  convertImageToAscii,
  DEFAULT_ASCII_OPTIONS,
} from "@/lib/ascii";

type UiState = {
  sourceImage: string | null;
  options: AsciiOptions;
  asciiText: string;
  isProcessing: boolean;
  error: string | null;
};

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function isImageFile(file: File): boolean {
  return ACCEPTED_TYPES.includes(file.type);
}

async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file);
  }

  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;

  await image.decode();
  URL.revokeObjectURL(url);
  return image;
}

function decodeImageElement(image: HTMLImageElement): Promise<void> {
  if (typeof image.decode === "function") {
    return image.decode();
  }

  return new Promise((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Image decode failed"));
  });
}

function downloadAscii(asciiText: string): void {
  const blob = new Blob([asciiText], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "ascii-art.txt";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function AsciiConverter() {
  const [state, setState] = useState<UiState>({
    sourceImage: null,
    options: DEFAULT_ASCII_OPTIONS,
    asciiText: "",
    isProcessing: false,
    error: null,
  });

  const [fileName, setFileName] = useState<string>("");

  const hasAscii = state.asciiText.trim().length > 0;

  const widthLabel = useMemo(() => `${state.options.width} 列`, [state.options.width]);

  const processFile = async (file: File): Promise<void> => {
    if (!isImageFile(file)) {
      setState((previous) => ({
        ...previous,
        error: "请上传 JPG、PNG 或 WEBP 图片。",
      }));
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setFileName(file.name);
    setState((previous) => ({
      ...previous,
      sourceImage: previewUrl,
      isProcessing: true,
      error: null,
    }));

    try {
      const image = await loadImage(file);
      const asciiText = convertImageToAscii(image, state.options);
      setState((previous) => ({
        ...previous,
        asciiText,
        isProcessing: false,
        error: null,
      }));
    } catch {
      setState((previous) => ({
        ...previous,
        isProcessing: false,
        error: "图片处理失败，请更换文件后重试。",
      }));
    }
  };

  const handleFileInput = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    await processFile(file);
    event.target.value = "";
  };

  const handleDrop = async (event: DragEvent<HTMLLabelElement>): Promise<void> => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (!file) {
      return;
    }
    await processFile(file);
  };

  const updateAndRecompute = (nextOptions: AsciiOptions): void => {
    setState((previous) => ({
      ...previous,
      options: nextOptions,
    }));

    if (!state.sourceImage) {
      return;
    }

    const preview = new Image();
    preview.src = state.sourceImage;
    decodeImageElement(preview)
      .then(() => {
        const asciiText = convertImageToAscii(preview, nextOptions);
        setState((previous) => ({
          ...previous,
          asciiText,
          error: null,
        }));
      })
      .catch(() => {
        setState((previous) => ({
          ...previous,
          error: "参数更新后预览刷新失败，请重新上传图片。",
        }));
      });
  };

  const handleCopy = async (): Promise<void> => {
    if (!hasAscii) {
      return;
    }
    await navigator.clipboard.writeText(state.asciiText);
  };

  return (
    <section className="converter-shell" aria-label="ASCII 转换工具">
      <div className="controls-card">
        <h2>上传图片</h2>
        <label
          className="upload-zone"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          <input
            aria-label="上传图片"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileInput}
          />
          <span>拖拽图片到这里，或点击上传</span>
          <small>支持格式：JPG、PNG、WEBP</small>
          {fileName ? <strong>{fileName}</strong> : null}
        </label>

        <div className="option-row">
          <label htmlFor="width">宽度</label>
          <input
            id="width"
            type="range"
            min={20}
            max={300}
            step={5}
            value={state.options.width}
            onChange={(event) => {
              const width = Number(event.target.value);
              updateAndRecompute({ ...state.options, width });
            }}
          />
          <span>{widthLabel}</span>
        </div>

        <div className="option-row">
          <label htmlFor="charset">字符集</label>
          <input
            id="charset"
            type="text"
            value={state.options.charset}
            onChange={(event) => {
              updateAndRecompute({
                ...state.options,
                charset: event.target.value,
              });
            }}
          />
        </div>

        <div className="option-row switch-row">
          <label htmlFor="invert">反转明暗</label>
          <input
            id="invert"
            type="checkbox"
            checked={state.options.invert}
            onChange={(event) => {
              updateAndRecompute({
                ...state.options,
                invert: event.target.checked,
              });
            }}
          />
        </div>

        <div className="action-row">
          <button type="button" onClick={handleCopy} disabled={!hasAscii}>
            复制
          </button>
          <button
            type="button"
            onClick={() => downloadAscii(state.asciiText)}
            disabled={!hasAscii}
          >
            下载 .txt
          </button>
        </div>

        {state.error ? <p className="error-text">{state.error}</p> : null}
      </div>

      <div className="preview-card">
        <h2>ASCII 预览</h2>
        {state.isProcessing ? <p>正在转换图片...</p> : null}
        {!state.isProcessing && !hasAscii ? (
          <p className="placeholder">转换结果会显示在这里。</p>
        ) : null}
        {state.sourceImage ? (
          <div className="source-image-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="source-image" src={state.sourceImage} alt="上传的原图" />
          </div>
        ) : null}
        <pre data-testid="ascii-output" aria-live="polite">
          {state.asciiText}
        </pre>
      </div>
    </section>
  );
}
