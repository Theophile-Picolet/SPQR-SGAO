import { AxiosError, type AxiosResponse } from "axios";
import { retryPolicy } from "@/helpers/retryPolicy";

// An error as axios builds it when the API answers with this status
function apiError(status: number) {
  return new AxiosError(
    "Request failed",
    String(status),
    undefined,
    undefined,
    {
      status,
    } as AxiosResponse,
  );
}

describe("retryPolicy", () => {
  it.each([401, 403])("never retries a %i answer of the API", (status) => {
    expect(retryPolicy(0, apiError(status))).toBe(false);
  });

  it("retries a server error", () => {
    expect(retryPolicy(0, apiError(500))).toBe(true);
  });

  it("retries a network failure, which has no response", () => {
    expect(retryPolicy(1, new AxiosError("Network Error"))).toBe(true);
  });

  it("retries an error that does not come from axios", () => {
    expect(retryPolicy(0, new Error("boom"))).toBe(true);
  });

  it("gives up after 3 retries", () => {
    expect(retryPolicy(2, apiError(500))).toBe(true);
    expect(retryPolicy(3, apiError(500))).toBe(false);
  });
});
