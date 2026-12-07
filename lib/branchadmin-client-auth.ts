export interface BranchAdminClientSession {
  branchId: string;
  branchCode: string;
  branchName: string;
  city: string;
  adminName: string;
  adminEmail: string;
  initials: string;
}

const SESSION_KEY = "spn_branchadmin_session";
const SESSION_EVENT = "spn-branchadmin-session-change";

const DEFAULT_BRANCH_SESSION: BranchAdminClientSession = {
  branchId: "",
  branchCode: "BR-01",
  branchName: "SPN Branch Portal",
  city: "West Bengal",
  adminName: "Branch Admin",
  adminEmail: "branch@spnsolar.com",
  initials: "BA",
};

let cachedRaw: string | null = null;
let cachedSession: BranchAdminClientSession = DEFAULT_BRANCH_SESSION;

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function getDefaultBranchAdminClientSession(): BranchAdminClientSession {
  return DEFAULT_BRANCH_SESSION;
}

export function saveBranchAdminClientSession(
  data: Omit<BranchAdminClientSession, "initials">
): BranchAdminClientSession {
  const session: BranchAdminClientSession = {
    ...data,
    initials: computeInitials(data.adminName),
  };

  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(session);
      window.localStorage.setItem(SESSION_KEY, serialized);
      cachedRaw = serialized;
      cachedSession = session;
      window.dispatchEvent(new Event(SESSION_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
  return session;
}

export function getBranchAdminClientSession(): BranchAdminClientSession {
  if (typeof window === "undefined") {
    return DEFAULT_BRANCH_SESSION;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedSession = DEFAULT_BRANCH_SESSION;
      return DEFAULT_BRANCH_SESSION;
    }
    if (raw === cachedRaw) {
      return cachedSession;
    }

    const parsed = JSON.parse(raw) as Partial<BranchAdminClientSession>;
    if (!parsed.branchId || !parsed.adminName) {
      return DEFAULT_BRANCH_SESSION;
    }

    cachedRaw = raw;
    cachedSession = {
      branchId: parsed.branchId,
      branchCode: parsed.branchCode || "BR-01",
      branchName: parsed.branchName || "SPN Branch",
      city: parsed.city || "West Bengal",
      adminName: parsed.adminName,
      adminEmail: parsed.adminEmail || "",
      initials: parsed.initials || computeInitials(parsed.adminName),
    };
    return cachedSession;
  } catch {
    return DEFAULT_BRANCH_SESSION;
  }
}

export function subscribeBranchAdminClientSession(
  callback: () => void
): () => void {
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

export function clearBranchAdminClientSession(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(SESSION_KEY);
      cachedRaw = null;
      cachedSession = DEFAULT_BRANCH_SESSION;
      window.dispatchEvent(new Event(SESSION_EVENT));
    } catch {
      // Ignore storage errors
    }
  }
}
