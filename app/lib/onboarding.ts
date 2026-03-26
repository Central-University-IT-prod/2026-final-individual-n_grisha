const ONBOARDING_KEY = "onboarding";

export type OnboardingState = {
  welcomeStep: number | "done";
  gameStep: number | "done";
};

const DEFAULT_STATE: OnboardingState = {
  welcomeStep: 0,
  gameStep: 0,
};

export function getOnboardingState(): OnboardingState {
  const raw = localStorage.getItem(ONBOARDING_KEY);
  if (!raw) return DEFAULT_STATE;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === "boolean") {
      return parsed ? DEFAULT_STATE : { welcomeStep: "done", gameStep: "done" };
    }
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

export function setOnboardingState(state: OnboardingState) {
  localStorage.setItem(ONBOARDING_KEY, JSON.stringify(state));
}

export function getWelcomeOnboardingStep(): number | null {
  const s = getOnboardingState();
  if (s.welcomeStep === "done") return null;
  return s.welcomeStep;
}

export function getGameOnboardingStep(): number | null {
  const s = getOnboardingState();
  if (s.gameStep === "done") return null;
  return s.gameStep;
}

export const WELCOME_ONBOARDING_STEPS = 5;
export const GAME_ONBOARDING_STEPS = 4;

export function advanceWelcomeOnboarding() {
  const s = getOnboardingState();
  if (s.welcomeStep === "done") return;
  const next = s.welcomeStep + 1;
  setOnboardingState({
    ...s,
    welcomeStep: next >= WELCOME_ONBOARDING_STEPS ? "done" : next,
  });
}

export function advanceGameOnboarding() {
  const s = getOnboardingState();
  if (s.gameStep === "done") return;
  const next = s.gameStep + 1;
  setOnboardingState({
    ...s,
    gameStep: next >= GAME_ONBOARDING_STEPS ? "done" : next,
  });
}

export function skipWelcomeOnboarding() {
  const s = getOnboardingState();
  setOnboardingState({ ...s, welcomeStep: "done" });
}

export function skipGameOnboarding() {
  const s = getOnboardingState();
  setOnboardingState({ ...s, gameStep: "done" });
}

export function skipAllOnboarding() {
  setOnboardingState({ welcomeStep: "done", gameStep: "done" });
}

/** @deprecated Use getOnboardingState / getWelcomeOnboardingStep instead */
export function getOnboarding() {
  const s = getOnboardingState();
  return s.welcomeStep !== "done" || s.gameStep !== "done";
}

/** @deprecated Use skipAllOnboarding instead */
export function skipOnboarding() {
  skipAllOnboarding();
}