import { fireEvent, render, screen } from "@testing-library/react";
import TextField from "@/components/TextField";

describe("TextField", () => {
  it("links the label to the input", () => {
    render(<TextField label="Collectivité" />);
    const input = screen.getByLabelText("Collectivité");
    expect(input).toBe(screen.getByRole("textbox", { name: "Collectivité" }));
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveClass("field__control");
  });

  it("marks a required field without adding the star to its name", () => {
    render(<TextField label="Sujet" required />);
    expect(screen.getByRole("textbox", { name: "Sujet" })).toBeRequired();
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
  });

  it("uses the id it is given", () => {
    render(<TextField label="Email" id="email" type="email" />);
    expect(screen.getByLabelText("Email")).toHaveAttribute("id", "email");
    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
  });

  it("gives two fields two different ids", () => {
    render(
      <>
        <TextField label="Prénom" />
        <TextField label="Nom" />
      </>,
    );
    expect(screen.getByLabelText("Prénom").id).not.toBe(
      screen.getByLabelText("Nom").id,
    );
  });

  it("is valid and silent without an error", () => {
    render(<TextField label="Montant" />);
    const input = screen.getByLabelText("Montant");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the error, announces it and links it to the input", () => {
    render(<TextField label="Montant" error="Le montant doit être positif" />);
    const input = screen.getByLabelText("Montant");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Le montant doit être positif");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Le montant doit être positif");
    expect(input.closest(".field")).toHaveClass("field--invalid");
  });

  it("passes the usual input props and events", () => {
    const onChange = jest.fn();
    render(
      <TextField
        label="Recherche"
        placeholder="Rechercher..."
        onChange={onChange}
      />,
    );
    const input = screen.getByPlaceholderText("Rechercher...");
    fireEvent.change(input, { target: { value: "Lyon" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input).toHaveValue("Lyon");
  });
});
