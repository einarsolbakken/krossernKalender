const FAMILY_SESSION_KEY = "calendar-family-session";

// Only the signed, read-only token is persisted; never the family password.
export function storeFamilySession(token: string) {
  localStorage.setItem(FAMILY_SESSION_KEY, token);
  sessionStorage.removeItem(FAMILY_SESSION_KEY);
}

export function clearFamilySession() {
  localStorage.removeItem(FAMILY_SESSION_KEY);
  sessionStorage.removeItem(FAMILY_SESSION_KEY);
}

export function getFamilySession() {
  const token = localStorage.getItem(FAMILY_SESSION_KEY) ?? sessionStorage.getItem(FAMILY_SESSION_KEY);
  if (!token) return null;
  const expires = /^family\.(\d+)\.[\da-f-]{36}\.[\da-f]{64}$/.exec(token)?.[1];
  // This is only a UI expiry check; the server still verifies the signature.
  if (!expires || Number(expires) <= Math.floor(Date.now() / 1000)) {
    clearFamilySession();
    return null;
  }
  storeFamilySession(token);
  return token;
}