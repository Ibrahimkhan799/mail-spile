import { describe, expect, it } from "vitest";
import { expandUtility, expandClassList } from "./tailwind";

describe("tailwind expansion", () => {
  it("maps spacing, color, and flex utilities", () => {
    expect(expandUtility("p-4")).toEqual({ padding: "16px" });
    expect(expandUtility("bg-indigo-600")).toEqual({ "background-color": "#4f46e5" });
    expect(expandUtility("flex")).toEqual({ display: "flex" });
    expect(expandUtility("max-w-[600px]")).toEqual({ "max-width": "600px" });
    expect(expandUtility("mx-auto")).toEqual({
      "margin-left": "auto",
      "margin-right": "auto",
    });
  });

  it("merges a class list with later utilities winning", () => {
    const styles = expandClassList("p-2 p-4 text-center bg-white");
    expect(styles.padding).toBe("16px");
    expect(styles["text-align"]).toBe("center");
    expect(styles["background-color"]).toBe("#ffffff");
  });

  it("returns null for unknown utilities", () => {
    expect(expandUtility("hover:bg-red-500")).toBeNull();
  });
});
