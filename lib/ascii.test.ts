import { describe, expect, it } from "vitest";
import { calculateAsciiDimensions, grayscaleToAscii } from "@/lib/ascii";

describe("grayscaleToAscii", () => {
  it("maps grayscale values to stable characters", () => {
    const output = grayscaleToAscii(
      [
        [0, 128, 255],
        [64, 192, 255],
      ],
      { charset: "@.-", invert: false },
    );

    expect(output).toBe("@.-\n.--");
  });

  it("inverts the mapping when invert is enabled", () => {
    const output = grayscaleToAscii([[0, 128, 255]], {
      charset: "@.-",
      invert: true,
    });

    expect(output).toBe("-.@");
  });
});

describe("calculateAsciiDimensions", () => {
  it("changes output dimensions based on width", () => {
    const small = calculateAsciiDimensions(1200, 800, 60);
    const large = calculateAsciiDimensions(1200, 800, 180);

    expect(small.width).toBe(60);
    expect(large.width).toBe(180);
    expect(large.height).toBeGreaterThan(small.height);
  });
});
