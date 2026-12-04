import { fireEvent, render, screen } from "@testing-library/react";
import Button from "@/components/Button";

describe("Button", () => {
  it("is a primary button of type button by default", () => {
    render(<Button>Créer</Button>);
    const button = screen.getByRole("button", { name: "Créer" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("button", "button--primary");
    expect(button).not.toHaveClass("button--large", "button--block");
  });

  it.each(["primary", "secondary", "ghost", "destructive"] as const)(
    "applies the %s variant",
    (variant) => {
      render(<Button variant={variant}>Action</Button>);
      expect(screen.getByRole("button")).toHaveClass(`button--${variant}`);
    },
  );

  it("applies the large size and the full width", () => {
    render(
      <Button size="large" block className="extra">
        Action
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveClass(
      "button--large",
      "button--block",
      "extra",
    );
  });

  it("can be a submit button", () => {
    render(<Button type="submit">Envoyer</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("calls onClick, except when it is disabled", () => {
    const onClick = jest.fn();
    const { rerender } = render(<Button onClick={onClick}>Action</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} disabled>
        Action
      </Button>,
    );
    expect(screen.getByRole("button")).toBeDisabled();
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
