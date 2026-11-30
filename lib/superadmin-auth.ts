export interface SuperAdminSession {
  name: string;
  email: string;
  role: string;
  initials: string;
}

export const DEMO_CREDENTIALS = {
  email: "superadmin@cripcccode.com",
  password: "Admin@1234",
  name: "SK Sayril Amed",
  role: "Super Admin",
} as const;

const SESSION_KEY = "cripcccode_superadmin_session";
const SESSION_EVENT = "cripcccode-session-change";

const DEFAULT_SESSION: SuperAdminSession = {
  name: DEMO_CREDENTIALS.name,
  email: DEMO_CREDENTIALS.email,
  role: DEMO_CREDENTIALS.role,
  initials: "SA",
};

let cachedRaw: string | null = null;
let cachedSession: SuperAdminSession = DEFAULT_SESSION;

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

/** Returns a stable server-safe default Super Admin session snapshot. */
export function getDefaultDemoSession(): SuperAdminSession {
  return DEFAULT_SESSION;
}

/** Saves the active Super Admin demo session in localStorage and notifies subscribers. */
export function saveDemoSession(name: string, email: string): SuperAdminSession {
  const cleanName = name.trim() || DEMO_CREDENTIALS.name;
  const session: SuperAdminSession = {
    name: cleanName,
    email: email.trim() || DEMO_CREDENTIALS.email,
    role: DEMO_CREDENTIALS.role,
    initials: computeInitials(cleanName),
  };

  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(session);
      window.localStorage.setItem(SESSION_KEY, serialized);
      cachedRaw = serialized;
      cachedSession = session;
      window.dispatchEvent(new Event(SESSION_EVENT));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  return session;
}

/** Reads the current Super Admin demo session with referential stability for useSyncExternalStore. */
export function getDemoSession(): SuperAdminSession {
  if (typeof window === "undefined") {
    return DEFAULT_SESSION;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedSession = DEFAULT_SESSION;
      return DEFAULT_SESSION;
    }

    if (raw === cachedRaw) {
      return cachedSession;
    }

    const parsed = JSON.parse(raw) as Partial<SuperAdminSession>;
    if (!parsed.name || !parsed.email) {
      return DEFAULT_SESSION;
    }

    cachedRaw = raw;
    cachedSession = {
      name: parsed.name,
      email: parsed.email,
      role: parsed.role || DEMO_CREDENTIALS.role,
      initials: parsed.initials || computeInitials(parsed.name),
    };
    return cachedSession;
  } catch {
    return DEFAULT_SESSION;
  }
}

/** Subscribes to demo session updates across tabs and within the current window. */
export function subscribeDemoSession(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", callback);
  window.addEventListener(SESSION_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SESSION_EVENT, callback);
  };
}

/** Clears the Super Admin demo session on logout. */
export function clearDemoSession(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(SESSION_KEY);
      cachedRaw = null;
      cachedSession = DEFAULT_SESSION;
      window.dispatchEvent(new Event(SESSION_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
}
