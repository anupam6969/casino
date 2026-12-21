// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { currentLocation } from "./location.js";
import { launchGame } from "./gamesApi.js";

function setup(required) {
  const fetch = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => ({ required }) });
  const getCurrentPosition = vi.fn();
  vi.stubGlobal("fetch", fetch);
  vi.stubGlobal("navigator", { geolocation: { getCurrentPosition } });
  return { fetch, getCurrentPosition };
}
afterEach(() => vi.unstubAllGlobals());

it("does not request browser permission when location is disabled", async () => {
  const { getCurrentPosition } = setup(false);
  expect(await currentLocation()).toBeUndefined();
  expect(getCurrentPosition).not.toHaveBeenCalled();
});
it("sends only fresh coordinates and accuracy in the authenticated POST", async () => {
  const { getCurrentPosition, fetch } = setup(true);
  const coords = { latitude: 1, longitude: 2, accuracy: 3 };
  getCurrentPosition.mockImplementation(success => success({ coords: { ...coords, speed: 4 } }));
  fetch.mockResolvedValueOnce({ ok: true, json: async () => ({}) });
  await launchGame({ game: "fixture", currency: "SC" });
  expect(getCurrentPosition.mock.calls[0][2].maximumAge).toBe(0);
  const [url, init] = fetch.mock.calls[1];
  expect(url).toMatch(/\/casino-games\/launch$/);
  expect(init.credentials).toBe("include");
  expect(JSON.parse(init.body).location).toEqual(coords);
});
it("stops before launch when permission is denied", async () => {
  const { getCurrentPosition, fetch } = setup(true);
  getCurrentPosition.mockImplementation((success, failure) => failure());
  await expect(launchGame({})).rejects.toThrow("Allow location access");
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("does not assume an unknown policy is disabled", async () => {
  setup(undefined);
  await expect(currentLocation()).rejects.toThrow("unavailable");
});
