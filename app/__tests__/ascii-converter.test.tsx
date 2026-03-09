import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AsciiConverter } from "@/components/ascii-converter";

const { convertImageToAsciiMock } = vi.hoisted(() => ({
  convertImageToAsciiMock: vi.fn(
    (_input: ImageBitmap | HTMLImageElement, options: { width: number; invert: boolean }) =>
      `ascii-${options.width}-${options.invert ? "inv" : "std"}`,
  ),
}));

vi.mock("@/lib/ascii", () => ({
  DEFAULT_ASCII_OPTIONS: {
    width: 120,
    charset: "@%#*+=-:. ",
    invert: false,
  },
  convertImageToAscii: convertImageToAsciiMock,
}));

describe("AsciiConverter", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    Object.defineProperty(globalThis, "createImageBitmap", {
      writable: true,
      value: vi.fn(async () => ({ width: 400, height: 200 })),
    });

    Object.defineProperty(globalThis.URL, "createObjectURL", {
      writable: true,
      value: vi.fn(() => "blob:preview"),
    });

    Object.defineProperty(globalThis.URL, "revokeObjectURL", {
      writable: true,
      value: vi.fn(),
    });

    Object.defineProperty(globalThis.navigator, "clipboard", {
      writable: true,
      value: { writeText: vi.fn(async () => undefined) },
    });

    Object.defineProperty(globalThis.HTMLAnchorElement.prototype, "click", {
      writable: true,
      value: vi.fn(),
    });

    Object.defineProperty(globalThis.HTMLImageElement.prototype, "decode", {
      writable: true,
      value: vi.fn(async () => undefined),
    });
  });

  it("uploads image and renders generated ASCII", async () => {
    render(<AsciiConverter />);

    const input = screen.getByLabelText("上传图片");
    const file = new File(["image"], "test.png", { type: "image/png" });

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByTestId("ascii-output")).toHaveTextContent("ascii-120-std");
    });
  });

  it("recomputes output when width changes", async () => {
    render(<AsciiConverter />);

    const input = screen.getByLabelText("上传图片");
    const file = new File(["image"], "test.png", { type: "image/png" });

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByTestId("ascii-output")).toHaveTextContent("ascii-120-std");
    });

    const widthSlider = screen.getByLabelText("宽度");
    fireEvent.change(widthSlider, { target: { value: "200" } });

    await waitFor(() => {
      expect(screen.getByTestId("ascii-output")).toHaveTextContent("ascii-200-std");
    });
  });

  it("copies ASCII output to clipboard", async () => {
    render(<AsciiConverter />);

    const input = screen.getByLabelText("上传图片");
    const file = new File(["image"], "test.png", { type: "image/png" });

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByTestId("ascii-output")).toHaveTextContent("ascii-120-std");
    });

    fireEvent.click(screen.getByRole("button", { name: "复制" }));

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith("ascii-120-std");
    });
  });
});
