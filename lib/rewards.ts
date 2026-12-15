/**
 * Client-side prototype rewards & XP points store for MANEtenance.
 *
 * Each submitted facilities report awards STARS_PER_REPORT (100) XP/stars.
 * Users (including guests in prototype mode) can view their balance in the
 * map topbar and profile page, and redeem stars for campus rewards.
 * Persisted in localStorage and synced across components & tabs via
 * useSyncExternalStore.
 */

export const STARS_PER_REPORT = 100;

export type RewardItem = {
  id: string;
  title: string;
  description: string;
  cost: number;
  codePrefix: string;
};

export const REWARDS_CATALOG: readonly RewardItem[] = [
  {
    id: "dining-dollars-5",
    title: "$5 Dining Dollars",
    description: "$5 credit toward Columbia Dining locations.",
    cost: 500,
    codePrefix: "CU-DINE",
  },
  {
    id: "columbia-hoodie",
    title: "Columbia Hoodie",
    description: "Redeemable Columbia light blue & white campus hoodie.",
    cost: 2500,
    codePrefix: "CU-HOOD",
  },
];

export type RewardReportEntry = {
  id: string;
  reference?: string;
  name: string;
  uni: string;
  locationId: string;
  locationName: string;
  appliance: string;
  area?: string;
  issueType?: string;
  createdAt: string;
  starsEarned: number;
};

export type RedeemedRewardEntry = {
  redemptionId: string;
  rewardId: string;
  title: string;
  cost: number;
  code: string;
  redeemedAt: string;
};

export type RewardsState = {
  /** Current spendable XP / star balance. */
  stars: number;
  reportsCount: number;
  name: string;
  uni: string;
  history: readonly RewardReportEntry[];
  redemptions: readonly RedeemedRewardEntry[];
};

const STORAGE_KEY = "manetenance_rewards_v1";
const MAX_HISTORY = 20;

export const EMPTY_REWARDS_STATE: RewardsState = Object.freeze({
  stars: 0,
  reportsCount: 0,
  name: "",
  uni: "",
  history: Object.freeze([]),
  redemptions: Object.freeze([]),
});

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined = undefined;
let cachedState: RewardsState = EMPTY_REWARDS_STATE;

function parseState(raw: string | null): RewardsState {
  if (!raw) return EMPTY_REWARDS_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<RewardsState>;
    const stars =
      typeof parsed.stars === "number" &&
      Number.isFinite(parsed.stars) &&
      parsed.stars >= 0
        ? Math.floor(parsed.stars)
        : 0;
    const history = Array.isArray(parsed.history)
      ? parsed.history.filter(
          (item): item is RewardReportEntry =>
            Boolean(item) &&
            typeof item.id === "string" &&
            typeof item.locationName === "string" &&
            typeof item.appliance === "string" &&
            typeof item.starsEarned === "number",
        )
      : [];
    const redemptions = Array.isArray(parsed.redemptions)
      ? parsed.redemptions.filter(
          (item): item is RedeemedRewardEntry =>
            Boolean(item) &&
            typeof item.redemptionId === "string" &&
            typeof item.rewardId === "string" &&
            typeof item.title === "string" &&
            typeof item.cost === "number" &&
            typeof item.code === "string",
        )
      : [];
    const reportsCount =
      typeof parsed.reportsCount === "number" &&
      parsed.reportsCount >= history.length
        ? Math.floor(parsed.reportsCount)
        : history.length;

    return {
      stars,
      reportsCount,
      name: typeof parsed.name === "string" ? parsed.name : "",
      uni: typeof parsed.uni === "string" ? parsed.uni : "",
      history,
      redemptions,
    };
  } catch {
    return EMPTY_REWARDS_STATE;
  }
}

export function getRewardsSnapshot(): RewardsState {
  if (typeof window === "undefined") return EMPTY_REWARDS_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    cachedState = parseState(raw);
    return cachedState;
  } catch {
    return cachedState;
  }
}

export function getRewardsServerSnapshot(): RewardsState {
  return EMPTY_REWARDS_STATE;
}

export function subscribeRewards(listener: () => void): () => void {
  listeners.add(listener);

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function saveAndEmit(next: RewardsState) {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedState = next;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota / private-mode errors; in-memory state still updates.
    }
  }

  for (const listener of listeners) {
    listener();
  }
}

/**
 * Awards points for a newly submitted report. Idempotent by report `id` so the
 * same report cannot accidentally be credited twice.
 */
export function awardReportStars(entry: RewardReportEntry): RewardsState {
  const current = getRewardsSnapshot();
  if (current.history.some((item) => item.id === entry.id)) {
    return current;
  }

  const next: RewardsState = {
    ...current,
    stars: current.stars + entry.starsEarned,
    reportsCount: current.reportsCount + 1,
    name: entry.name || current.name,
    uni: entry.uni || current.uni,
    history: [entry, ...current.history].slice(0, MAX_HISTORY),
  };

  saveAndEmit(next);
  return next;
}

function generateVoucherCode(prefix: string): string {
  const suffix =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 6).toUpperCase()
      : Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${suffix}`;
}

export type RedeemResult =
  | { ok: true; entry: RedeemedRewardEntry }
  | { ok: false; error: string };

/**
 * Redeems a reward from REWARDS_CATALOG if the user has enough points.
 */
export function redeemReward(rewardId: string): RedeemResult {
  const reward = REWARDS_CATALOG.find((r) => r.id === rewardId);
  if (!reward) {
    return { ok: false, error: "Reward not found." };
  }

  const current = getRewardsSnapshot();
  if (current.stars < reward.cost) {
    return {
      ok: false,
      error: `You need ${(reward.cost - current.stars).toLocaleString()} more points to redeem ${reward.title}.`,
    };
  }

  const entry: RedeemedRewardEntry = {
    redemptionId:
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    rewardId: reward.id,
    title: reward.title,
    cost: reward.cost,
    code: generateVoucherCode(reward.codePrefix),
    redeemedAt: new Date().toISOString(),
  };

  const next: RewardsState = {
    ...current,
    stars: current.stars - reward.cost,
    redemptions: [entry, ...current.redemptions].slice(0, MAX_HISTORY),
  };

  saveAndEmit(next);
  return { ok: true, entry };
}
