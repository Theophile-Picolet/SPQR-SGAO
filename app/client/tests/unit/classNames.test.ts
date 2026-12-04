import { classNames } from "@/helpers/classNames";

describe("classNames", () => {
  it("joins the names that are set and drops the others", () => {
    expect(classNames("button", false, "button--large", null, undefined)).toBe(
      "button button--large",
    );
  });

  it("returns an empty string when nothing is set", () => {
    expect(classNames(false, undefined)).toBe("");
  });
});
