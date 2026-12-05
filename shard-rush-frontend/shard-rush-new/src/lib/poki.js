import { useEffect } from "react";

/**
 * Thin, failure-proof wrapper around the official Poki SDK.
 * Outside Poki (local dev, preview, other portals) every call is a silent no-op,
 * so the game stays fully playable as a standalone HTML5 build.
 */
const SDK_URL = "https://game-cdn.poki.com/scripts/v2/poki-sdk.js";

/** Poki only serves the SDK to approved hosts — everywhere else we stay silent. */
const POKI_HOSTS = ["poki.com", "poki-gdn.com", "poki.dev", "pokiusercontent.com", "poki-cdn.com"];

function onPokiHost() {
  if (typeof window === "undefined") return false;
  if (window.__POKI_ENABLED === true) return true;
  const host = window.location.hostname || "";
  return POKI_HOSTS.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

let sdk = null;
let requested = false;
let initPromise = null;

const call = (fn) => {
  try {
    const out = fn();
    return out && typeof out.then === "function" ? out : Promise.resolve(out);
  } catch {
    return Promise.resolve();
  }
};

export function initPoki() {
  if (typeof window === "undefined" || !onPokiHost()) return Promise.resolve(false);
  if (initPromise) return initPromise;

  initPromise = new Promise((resolve) => {
    const boot = () => {
      sdk = window.PokiSDK || null;
      if (!sdk) return resolve(false);
      call(() => sdk.init()).then(() => {
        call(() => sdk.gameLoadingFinished && sdk.gameLoadingFinished());
        resolve(true);
      });
    };

    if (window.PokiSDK) {
      boot();
      return;
    }
    if (requested) return resolve(false);
    requested = true;

    const script = document.createElement("script");
    script.src = SDK_URL;
    script.async = true;
    script.onload = boot;
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
    setTimeout(() => resolve(Boolean(sdk)), 4000);
  });

  return initPromise;
}

export function gameplayStart() {
  call(() => sdk && sdk.gameplayStart && sdk.gameplayStart());
}

export function gameplayStop() {
  call(() => sdk && sdk.gameplayStop && sdk.gameplayStop());
}

export function happyTime(intensity = 1) {
  call(() => sdk && sdk.happyTime && sdk.happyTime(intensity));
}

/** Runs an ad break when the portal supports it; always resolves. */
export function commercialBreak() {
  return call(() => sdk && sdk.commercialBreak && sdk.commercialBreak());
}

/** Wires loading + gameplay lifecycle events for a route that plays the game. */
export function usePokiGameplay(active) {
  useEffect(() => {
    initPoki();
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    gameplayStart();
    return () => gameplayStop();
  }, [active]);
}
