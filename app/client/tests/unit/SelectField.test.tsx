import { fireEvent, render, screen } from "@testing-library/react";
import SelectField from "@/components/SelectField";

describe("SelectField", () => {
  it("is a list linked to its label, with its options", () => {
    render(
      <SelectField label="Division">
        <option value="1">Conseil</option>
        <option value="2">Audit</option>
      </SelectField>,
    );
    const select = screen.getByRole("combobox", { name: "Division" });
    expect(select).toHaveClass("field__control", "field__control--select");
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });

  it("starts with the empty choice when there is a placeholder", () => {
    render(
      <SelectField
        label="Division"
        placeholder="Sélectionner..."
        defaultValue=""
      >
        <option value="1">Conseil</option>
      </SelectField>,
    );
    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveTextContent("Sélectionner...");
    expect(options[0]).toHaveValue("");
    expect(screen.getByRole("combobox")).toHaveValue("");
  });

  it("has no empty choice without a placeholder", () => {
    render(
      <SelectField label="Division">
        <option value="1">Conseil</option>
      </SelectField>,
    );
    expect(screen.getAllByRole("option")).toHaveLength(1);
  });

  it("calls onChange with the chosen option", () => {
    const onChange = jest.fn();
    render(
      <SelectField label="Division" onChange={onChange}>
        <option value="1">Conseil</option>
        <option value="2">Audit</option>
      </SelectField>,
    );
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "2" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("combobox")).toHaveValue("2");
  });

  it("shows its error and hides the chevron from screen readers", () => {
    const { container } = render(
      <SelectField label="Division" required error="Choisir une division">
        <option value="1">Conseil</option>
      </SelectField>,
    );
    const select = screen.getByRole("combobox", { name: "Division" });
    expect(select).toBeRequired();
    expect(select).toHaveAccessibleDescription("Choisir une division");
    expect(container.querySelector(".field__chevron")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});
