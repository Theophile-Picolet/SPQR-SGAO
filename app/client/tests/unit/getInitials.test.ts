import { getInitials } from "@/helpers/getInitials";

describe("getInitials", () => {
  it.each([
    ["Léa Petit", "LP"],
    ["marc dupont", "MD"],
    ["Jean de La Tour", "JT"],
    ["  Sara   Nguyen ", "SN"],
    ["Madonna", "MA"],
    ["X", "X"],
    ["", ""],
    ["   ", ""],
  ])("%j gives %j", (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });
});
