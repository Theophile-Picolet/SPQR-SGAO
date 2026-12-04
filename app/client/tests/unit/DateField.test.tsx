import { fireEvent, render, screen } from "@testing-library/react";
import DateField from "@/components/DateField";

describe("DateField", () => {
  it("is a date input linked to its label", () => {
    render(<DateField label="Date d'envoi" required />);
    const input = screen.getByLabelText("Date d'envoi", { exact: false });
    expect(input).toHaveAttribute("type", "date");
    expect(input).toBeRequired();
  });

  it("keeps the value as YYYY-MM-DD", () => {
    render(<DateField label="Date de retour" />);
    const input = screen.getByLabelText("Date de retour");
    fireEvent.change(input, { target: { value: "2026-12-04" } });
    expect(input).toHaveValue("2026-12-04");
  });

  it("shows its error", () => {
    render(<DateField label="Date de retour" error="Date invalide" />);
    expect(screen.getByLabelText("Date de retour")).toHaveAccessibleDescription(
      "Date invalide",
    );
  });
});
