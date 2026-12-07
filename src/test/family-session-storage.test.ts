import { beforeEach, describe, expect, it } from "vitest";
import { clearFamilySession, getFamilySession, storeFamilySession } from "@/lib/family-session-storage";

const key = "calendar-family-session";
const token = (expiry: number) => `family.${expiry}.12345678-1234-1234-1234-123456789abc.${"a".repeat(64)}`;

describe("persistent family login", () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

  it("retains login when the tab's session storage is cleared", () => {
    const session = token(Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60);
    storeFamilySession(session);
    sessionStorage.clear();
    expect(getFamilySession()).toBe(session);
    expect(localStorage.getItem(key)).toBe(session);
  });

  it("migrates a valid previous tab session without saving a password", () => {
    const session = token(Math.floor(Date.now() / 1000) + 3600);
    sessionStorage.setItem(key, session);
    expect(getFamilySession()).toBe(session);
    expect(localStorage.getItem(key)).toBe(session);
    expect(sessionStorage.getItem(key)).toBeNull();
    expect(localStorage.length).toBe(1);
  });

  it("removes expired login so the password form can appear", () => {
    localStorage.setItem(key, token(Math.floor(Date.now() / 1000) - 1));
    expect(getFamilySession()).toBeNull();
    expect(localStorage.getItem(key)).toBeNull();
  });

  it("logout removes both persistent and previous tab sessions", () => {
    const session = token(Math.floor(Date.now() / 1000) + 3600);
    localStorage.setItem(key, session);
    sessionStorage.setItem(key, session);
    clearFamilySession();
    expect(getFamilySession()).toBeNull();
    expect(localStorage.getItem(key)).toBeNull();
    expect(sessionStorage.getItem(key)).toBeNull();
  });
});