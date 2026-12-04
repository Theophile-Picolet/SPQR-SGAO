import { formatAmount } from "@/helpers/formatAmount";

// The browser separates thousands and the euro sign with narrow or no-break spaces: compare with plain spaces
const plain = (text: string) => text.replace(/\s/g, " ");

describe("formatAmount", () => {
  it("groups the thousands and adds the euro sign", () => {
    expect(plain(formatAmount(16200))).toBe("16 200 €");
  });

  it("shows the cents only when there are some", () => {
    expect(plain(formatAmount(16200.5))).toBe("16 200,50 €");
  });

  it("formats zero", () => {
    expect(plain(formatAmount(0))).toBe("0 €");
  });
});
