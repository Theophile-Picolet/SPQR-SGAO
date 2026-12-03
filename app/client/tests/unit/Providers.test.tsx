import { useQueryClient } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import Providers from "@/components/Providers";
import { retryPolicy } from "@/helpers/retryPolicy";

// Reads back the options the provider gave to the query client
function QueryDefaults() {
  const { staleTime, gcTime, retry } =
    useQueryClient().getDefaultOptions().queries ?? {};
  return (
    <ul>
      <li>staleTime {String(staleTime)}</li>
      <li>gcTime {String(gcTime)}</li>
      <li>{retry === retryPolicy ? "retryPolicy" : "other retry"}</li>
    </ul>
  );
}

describe("Providers", () => {
  it("renders its children", () => {
    render(
      <Providers>
        <p>content</p>
      </Providers>,
    );
    expect(screen.getByText("content")).toBeInTheDocument();
  });

  it("refetches at once, keeps unused data 5 minutes and uses retryPolicy", () => {
    render(
      <Providers>
        <QueryDefaults />
      </Providers>,
    );
    expect(screen.getByText("staleTime 0")).toBeInTheDocument();
    expect(screen.getByText("gcTime 300000")).toBeInTheDocument();
    expect(screen.getByText("retryPolicy")).toBeInTheDocument();
  });
});
