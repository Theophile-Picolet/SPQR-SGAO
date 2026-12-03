import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

describe("HomePage", () => {
  it("shows the title and the tagline", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("heading", { level: 1, name: "SGAO" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Suivi des références commerciales."),
    ).toBeInTheDocument();
  });
});
