import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "@/app/page";

describe("Home page", () => {
  it("renders the Chinese heading", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", {
        name: "即时将图片转换为 ASCII 字符画",
      }),
    ).toBeInTheDocument();
  });
});
