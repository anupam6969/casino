import { apiFetch } from "./apiClient.js";

export async function currentLocation() {
  let required;
  try {
    const response = await apiFetch("/location/config", { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (response.ok) required = (await response.json()).required;
  } catch {
    // An unavailable policy must not be interpreted as permission to continue.
  }
  if (required === false) return undefined;
  if (required !== true) throw new Error("Location checks are unavailable. Please retry later.");
  if (!navigator.geolocation) throw new Error("Use a secure browser with location access enabled.");
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords: { latitude, longitude, accuracy } }) => resolve({ latitude, longitude, accuracy }),
      () => reject(new Error("Allow location access in your browser and try again.")),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 },
    );
  });
}
