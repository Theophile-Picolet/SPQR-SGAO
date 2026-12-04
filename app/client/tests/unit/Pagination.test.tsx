import { fireEvent, render, screen } from "@testing-library/react";
import Pagination from "@/components/Pagination";

describe("Pagination", () => {
  it("shows nothing when there is one page", () => {
    const { container } = render(
      <Pagination page={1} pageCount={1} onPageChange={() => {}} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("marks the current page", () => {
    render(<Pagination page={2} pageCount={3} onPageChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Page 1" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("asks for the page that is clicked", () => {
    const onPageChange = jest.fn();
    render(<Pagination page={1} pageCount={3} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("goes to the previous and to the next page", () => {
    const onPageChange = jest.fn();
    render(<Pagination page={2} pageCount={3} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Page précédente" }));
    fireEvent.click(screen.getByRole("button", { name: "Page suivante" }));
    expect(onPageChange).toHaveBeenNthCalledWith(1, 1);
    expect(onPageChange).toHaveBeenNthCalledWith(2, 3);
  });

  it("disables the arrows at both ends", () => {
    const { rerender } = render(
      <Pagination page={1} pageCount={3} onPageChange={() => {}} />,
    );
    expect(
      screen.getByRole("button", { name: "Page précédente" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Page suivante" })).toBeEnabled();

    rerender(<Pagination page={3} pageCount={3} onPageChange={() => {}} />);
    expect(
      screen.getByRole("button", { name: "Page suivante" }),
    ).toBeDisabled();
  });

  it("hides the gaps from screen readers when there are many pages", () => {
    render(<Pagination page={10} pageCount={20} onPageChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Page 10" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(
      screen.queryByRole("button", { name: "Page 5" }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByText("…")).toHaveLength(2);
  });
});
