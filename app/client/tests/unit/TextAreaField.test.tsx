import { render, screen } from "@testing-library/react";
import TextAreaField from "@/components/TextAreaField";

describe("TextAreaField", () => {
  it("is a multi-line text box linked to its label", () => {
    render(<TextAreaField label="Notes" />);
    const area = screen.getByRole("textbox", { name: "Notes" });
    expect(area.tagName).toBe("TEXTAREA");
    expect(area).toHaveAttribute("rows", "4");
    expect(area).toHaveClass("field__control", "field__control--area");
  });

  it("takes a number of rows", () => {
    render(<TextAreaField label="Notes" rows={8} />);
    expect(screen.getByLabelText("Notes")).toHaveAttribute("rows", "8");
  });

  it("shows its error", () => {
    render(<TextAreaField label="Motif" required error="Motif obligatoire" />);
    const area = screen.getByRole("textbox", { name: "Motif" });
    expect(area).toBeRequired();
    expect(area).toBeInvalid();
    expect(area).toHaveAccessibleDescription("Motif obligatoire");
  });
});
