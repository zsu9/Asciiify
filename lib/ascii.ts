export type AsciiInput = ImageBitmap | HTMLImageElement;

export type AsciiOptions = {
  width: number;
  charset: string;
  invert: boolean;
};

export const DEFAULT_ASCII_OPTIONS: AsciiOptions = {
  width: 120,
  charset: "@%#*+=-:. ",
  invert: false,
};

const FONT_ASPECT_RATIO = 0.5;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function normalizeCharset(charset: string): string {
  const compact = charset.replace(/\n/g, "").trim();
  return compact.length > 0 ? compact : DEFAULT_ASCII_OPTIONS.charset;
}

export function calculateAsciiDimensions(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
): { width: number; height: number } {
  const width = clamp(Math.round(targetWidth), 20, 300);
  const raw = (sourceHeight / sourceWidth) * width * FONT_ASPECT_RATIO;
  return {
    width,
    height: Math.max(1, Math.round(raw)),
  };
}

export function grayscaleToAscii(
  grayscale: number[][],
  options: Pick<AsciiOptions, "charset" | "invert">,
): string {
  const charset = normalizeCharset(options.charset);
  const lastIndex = charset.length - 1;

  return grayscale
    .map((row) =>
      row
        .map((value) => {
          const normalized = clamp(value, 0, 255) / 255;
          const charIndex = Math.round(normalized * lastIndex);
          const mappedIndex = options.invert ? lastIndex - charIndex : charIndex;
          return charset[mappedIndex];
        })
        .join(""),
    )
    .join("\n");
}

function toGrayscaleMatrix(
  imageData: ImageData,
  width: number,
  height: number,
): number[][] {
  const matrix: number[][] = [];
  for (let y = 0; y < height; y += 1) {
    const row: number[] = [];
    for (let x = 0; x < width; x += 1) {
      const index = (y * width + x) * 4;
      const r = imageData.data[index] ?? 0;
      const g = imageData.data[index + 1] ?? 0;
      const b = imageData.data[index + 2] ?? 0;
      row.push(0.299 * r + 0.587 * g + 0.114 * b);
    }
    matrix.push(row);
  }
  return matrix;
}

export function convertImageToAscii(
  input: AsciiInput,
  options: AsciiOptions,
): string {
  const dimensions = calculateAsciiDimensions(input.width, input.height, options.width);

  const canvas = document.createElement("canvas");
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;

  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  if (!context) {
    throw new Error("Canvas is not available in this browser.");
  }

  context.drawImage(input, 0, 0, dimensions.width, dimensions.height);
  const imageData = context.getImageData(0, 0, dimensions.width, dimensions.height);
  const grayscale = toGrayscaleMatrix(imageData, dimensions.width, dimensions.height);

  return grayscaleToAscii(grayscale, {
    charset: options.charset,
    invert: options.invert,
  });
}
