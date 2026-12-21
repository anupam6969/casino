// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import IdentityVerification from "./IdentityVerification.jsx";

vi.mock("../components/Navbar.jsx", () => ({ default: () => null }));

const apiResponse = (outcome, status = 200) => ({
  status,
  ok: status >= 200 && status < 300,
  json: async () => ({ outcome }),
});

let fetchMock;

beforeEach(() => {
  fetchMock = vi.fn().mockRejectedValue(new Error("Unexpected request"));
  fetchMock.mockResolvedValueOnce(apiResponse("unverified"));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function fillForm() {
  await screen.findByRole("button", { name: "Verify identity" });
  const values = {
    "Legal first name": "Test",
    "Legal last name": "Player",
    "Residential street address": "123 Example Street",
    City: "Louisville",
    "State (two-letter code)": "KY",
    "ZIP code": "40223",
    "Date of birth": "1990-01-01",
  };
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
}

describe("player identity verification", () => {
  it.each([
    ["P", "Verification complete"],
    ["R", "Under staff review"],
    ["F", "Verification failed"],
  ])("displays outcome %s", async (outcome, message) => {
    fetchMock.mockResolvedValueOnce(apiResponse(outcome));
    render(<IdentityVerification />);
    await fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Verify identity" }));
    expect(await screen.findByText(message)).toBeTruthy();
    expect(fetchMock).toHaveBeenLastCalledWith(expect.stringMatching(/\/identity\/verify$/),
      expect.objectContaining({ method: "POST", credentials: "include" }));
  });

  it.each([
    ["provider pending", () => Promise.resolve(apiResponse("pending", 202))],
    ["unavailable", () => Promise.resolve(apiResponse(undefined, 503))],
    ["server error", () => Promise.resolve(apiResponse(undefined, 500))],
    ["network error", () => Promise.reject(new TypeError("Failed to fetch"))],
    ["timeout", () => Promise.reject(new DOMException("Timeout", "TimeoutError"))],
  ])("offers retry on %s", async (_, response) => {
    fetchMock.mockImplementationOnce(response);
    render(<IdentityVerification />);
    await fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Verify identity" }));
    expect(await screen.findByText("Pending")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry verification" })).toBeTruthy();
    expect(screen.queryByText("Verification failed")).toBeNull();
  });

  it("shows required fields and rejects a future date before submitting", async () => {
    render(<IdentityVerification />);
    fireEvent.click(await screen.findByRole("button", { name: "Verify identity" }));
    expect(screen.getByText("Legal first name is required.")).toBeTruthy();
    await fillForm();
    fireEvent.change(screen.getByLabelText("Date of birth"), { target: { value: "2999-01-01" } });
    fireEvent.click(screen.getByRole("button", { name: "Verify identity" }));
    expect(screen.getByText("Enter a valid past date of birth.")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("displays the existing pass without offering another submission", async () => {
    fetchMock.mockReset().mockResolvedValueOnce(apiResponse("P"));
    render(<IdentityVerification />);
    expect(await screen.findByText("Verification complete")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Verify identity" })).toBeNull();
  });

  it("prevents another submission while the first request is in flight", async () => {
    let finish;
    fetchMock.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    render(<IdentityVerification />);
    await fillForm();
    const button = screen.getByRole("button", { name: "Verify identity" });
    fireEvent.submit(button.form);
    fireEvent.submit(button.form);
    expect(screen.getByRole("button", { name: "Verifying…" }).matches(":disabled")).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    finish(apiResponse("P"));
    await waitFor(() => expect(screen.getByText("Verification complete")).toBeTruthy());
  });
});
