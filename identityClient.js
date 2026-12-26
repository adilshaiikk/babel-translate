/**
 * Zero-dependency Unified Identity Client (Browser + Node)
 * - Supabase PKCE Auth (S256, ?code= exchange, zero tokens in URLs)
 * - sessionStorage by default + explicit "Keep me signed in" (localStorage) opt-in
 * - Auto-refresh, session restoration, expired-session recovery, local/global signOut
 * - Profile & user_preferences CRUD
 * - Magic-byte validated Avatar upload (PNG/JPEG/WebP, max 2 MiB, rejects SVG/fake MIME) + signed URL
 * - Cloud sync for babel_glossary_terms, babel_translation_history, user_preferences.babel_history_enabled
 * - Consent-based migrate_local_batch('babel-translate', ...)
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === "object") {
    root.NvmIdentity = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const SESSION_STORAGE_KEY = "nvm_identity_session_v1";
  const PKCE_VERIFIER_KEY = "nvm_identity_pkce_verifier_v1";
  const REMEMBER_ME_KEY = "nvm_identity_remember_me_v1";
  const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MiB

  function getSafeStorage(kind, win) {
    try {
      const target = win || (typeof window !== "undefined" ? window : globalThis);
      return target && target[kind] ? target[kind] : null;
    } catch {
      return null;
    }
  }

  function readMetaContent(doc, names) {
    if (!doc || typeof doc.querySelector !== "function") return "";
    for (const name of names) {
      const el = doc.querySelector(`meta[name="${name}"]`);
      const val = el && typeof el.getAttribute === "function" ? el.getAttribute("content") : "";
      if (val && String(val).trim()) return String(val).trim();
    }
    return "";
  }

  function readIdentityConfig(win, doc) {
    const w = win || (typeof window !== "undefined" ? window : globalThis);
    const d = doc || (typeof document !== "undefined" ? document : null);
    const globalCfg = (w && w.__NVM_IDENTITY_CONFIG__) || {};

    const supabaseUrl = String(
      globalCfg.supabaseUrl ||
      globalCfg.url ||
      readMetaContent(d, ["nvm-supabase-url"]) ||
      ""
    ).trim().replace(/\/+$/, "");

    const supabaseAnonKey = String(
      globalCfg.supabaseAnonKey ||
      globalCfg.anonKey ||
      globalCfg.key ||
      readMetaContent(d, ["nvm-supabase-anon-key", "nvm-supabase-key"]) ||
      ""
    ).trim();

    return {
      supabaseUrl,
      supabaseAnonKey,
      configured: Boolean(supabaseUrl && supabaseAnonKey)
    };
  }

  function base64UrlEncode(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    let binary = "";
    for (let i = 0; i < arr.length; i++) {
      binary += String.fromCharCode(arr[i]);
    }
    let b64;
    if (typeof btoa === "function") {
      b64 = btoa(binary);
    } else if (typeof Buffer !== "undefined") {
      b64 = Buffer.from(arr).toString("base64");
    } else {
      throw new Error("Base64 encoding is unavailable in this environment.");
    }
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function getRandomBytes(length) {
    const bytes = new Uint8Array(length);
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
      crypto.getRandomValues(bytes);
      return bytes;
    }
    if (typeof require === "function") {
      const nodeCrypto = require("node:crypto");
      return new Uint8Array(nodeCrypto.randomBytes(length));
    }
    throw new Error("Secure random generator is unavailable.");
  }

  function generateCodeVerifier(byteLength = 48) {
    return base64UrlEncode(getRandomBytes(byteLength));
  }

  async function sha256Bytes(input) {
    const encoded = new TextEncoder().encode(String(input));
    if (typeof crypto !== "undefined" && crypto.subtle && typeof crypto.subtle.digest === "function") {
      const digest = await crypto.subtle.digest("SHA-256", encoded);
      return new Uint8Array(digest);
    }
    if (typeof require === "function") {
      const nodeCrypto = require("node:crypto");
      return new Uint8Array(nodeCrypto.createHash("sha256").update(encoded).digest());
    }
    throw new Error("SHA-256 digest is unavailable in this environment.");
  }

  async function deriveCodeChallenge(verifier) {
    const digest = await sha256Bytes(verifier);
    return base64UrlEncode(digest);
  }

  async function createPkcePair() {
    const verifier = generateCodeVerifier(48);
    const challenge = await deriveCodeChallenge(verifier);
    return { verifier, challenge, method: "S256" };
  }

  function toUint8Array(input) {
    if (!input) return new Uint8Array(0);
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (ArrayBuffer.isView(input)) {
      return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    }
    return new Uint8Array(0);
  }

  /**
   * Client-side magic-byte validation for avatar uploads.
   * Accepts only PNG, JPEG, and WebP up to 2 MiB; rejects SVG and spoofed MIME types.
   */
  function validateAvatarBytes(input, mimeHint = "") {
    const hint = String(mimeHint || "").trim().toLowerCase();
    if (hint === "image/svg+xml" || hint.includes("svg")) {
      return { ok: false, error: "SVG images are not allowed for avatars." };
    }

    const bytes = toUint8Array(input);
    if (!bytes || bytes.byteLength === 0) {
      return { ok: false, error: "Avatar file is empty." };
    }
    if (bytes.byteLength > MAX_AVATAR_BYTES) {
      return { ok: false, error: "Avatar exceeds the 2 MiB maximum file size." };
    }

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    ) {
      return { ok: true, ext: "png", mime: "image/png", size: bytes.byteLength };
    }

    // JPEG: FF D8 FF
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return { ok: true, ext: "jpg", mime: "image/jpeg", size: bytes.byteLength };
    }

    // WebP: RIFF....WEBP
    if (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    ) {
      return { ok: true, ext: "webp", mime: "image/webp", size: bytes.byteLength };
    }

    return {
      ok: false,
      error: "Unsupported or invalid image file. Only PNG, JPEG, and WebP (max 2 MiB) are allowed."
    };
  }

  async function readAndValidateAvatarFile(file) {
    if (!file) {
      return { ok: false, error: "No file selected." };
    }
    const mimeHint = typeof file.type === "string" ? file.type : "";
    if (typeof file.size === "number" && file.size > MAX_AVATAR_BYTES) {
      return { ok: false, error: "Avatar exceeds the 2 MiB maximum file size." };
    }
    let buffer;
    if (typeof file.arrayBuffer === "function") {
      buffer = await file.arrayBuffer();
    } else if (file instanceof Uint8Array || file instanceof ArrayBuffer) {
      buffer = file;
    } else {
      return { ok: false, error: "Unable to read avatar file bytes." };
    }
    const check = validateAvatarBytes(buffer, mimeHint);
    if (!check.ok) return check;
    return { ...check, bytes: toUint8Array(buffer) };
  }

  function createIdentityClient(options = {}) {
    const win = options.windowObj || (typeof window !== "undefined" ? window : null);
    const doc = options.documentObj || (typeof document !== "undefined" ? document : null);
    const fetchImpl = options.fetchImpl || (typeof fetch === "function" ? fetch.bind(globalThis) : null);
    const storageSession = options.storageSession !== undefined ? options.storageSession : getSafeStorage("sessionStorage", win);
    const storageLocal = options.storageLocal !== undefined ? options.storageLocal : getSafeStorage("localStorage", win);
    const nowFn = options.nowFn || (() => Math.floor(Date.now() / 1000));

    let config = options.config
      ? {
          supabaseUrl: String(options.config.supabaseUrl || "").trim().replace(/\/+$/, ""),
          supabaseAnonKey: String(options.config.supabaseAnonKey || "").trim(),
          configured: Boolean(options.config.supabaseUrl && options.config.supabaseAnonKey)
        }
      : readIdentityConfig(win, doc);

    let currentSession = null;
    let rememberMeState = false;
    let refreshTimer = null;
    let refreshPromise = null;
    const listeners = new Set();

    function notify(event, session) {
      for (const fn of listeners) {
        try {
          fn(event, session);
        } catch {
          // Isolate listener errors
        }
      }
    }

    function clearRefreshTimer() {
      if (refreshTimer) {
        clearTimeout(refreshTimer);
        refreshTimer = null;
      }
    }

    function scheduleAutoRefresh(session) {
      clearRefreshTimer();
      if (!session || !session.refresh_token || !session.expires_at) return;
      const secondsLeft = Number(session.expires_at) - nowFn();
      const delayMs = Math.max(1000, (secondsLeft - 60) * 1000);
      refreshTimer = setTimeout(() => {
        refreshSession().catch(() => {});
      }, delayMs);
      if (refreshTimer && typeof refreshTimer.unref === "function") {
        refreshTimer.unref();
      }
    }

    function normalizeSession(raw) {
      if (!raw || typeof raw !== "object" || !raw.access_token) return null;
      const expiresIn = Number(raw.expires_in || 3600);
      const expiresAt = raw.expires_at ? Number(raw.expires_at) : nowFn() + expiresIn;
      return {
        access_token: String(raw.access_token),
        refresh_token: raw.refresh_token ? String(raw.refresh_token) : "",
        token_type: String(raw.token_type || "bearer"),
        expires_in: expiresIn,
        expires_at: expiresAt,
        user: raw.user && typeof raw.user === "object" ? raw.user : null
      };
    }

    function saveSession(session, rememberMe = false) {
      const normalized = normalizeSession(session);
      if (!normalized) {
        clearStoredSession();
        return null;
      }
      currentSession = normalized;
      rememberMeState = Boolean(rememberMe);
      const serialized = JSON.stringify(normalized);
      try {
        if (rememberMeState && storageLocal) {
          storageLocal.setItem(SESSION_STORAGE_KEY, serialized);
          storageLocal.setItem(REMEMBER_ME_KEY, "1");
          if (storageSession) storageSession.removeItem(SESSION_STORAGE_KEY);
        } else {
          if (storageSession) storageSession.setItem(SESSION_STORAGE_KEY, serialized);
          if (storageLocal) {
            storageLocal.removeItem(SESSION_STORAGE_KEY);
            storageLocal.removeItem(REMEMBER_ME_KEY);
          }
        }
      } catch {
        // Ignore storage quota errors
      }
      scheduleAutoRefresh(normalized);
      return normalized;
    }

    function clearStoredSession() {
      clearRefreshTimer();
      currentSession = null;
      try {
        if (storageSession) {
          storageSession.removeItem(SESSION_STORAGE_KEY);
          storageSession.removeItem(PKCE_VERIFIER_KEY);
        }
        if (storageLocal) {
          storageLocal.removeItem(SESSION_STORAGE_KEY);
          storageLocal.removeItem(REMEMBER_ME_KEY);
        }
      } catch {
        // Ignore storage errors
      }
    }

    function loadStoredSession() {
      try {
        const fromSession = storageSession ? storageSession.getItem(SESSION_STORAGE_KEY) : null;
        if (fromSession) {
          return { session: normalizeSession(JSON.parse(fromSession)), rememberMe: false };
        }
        const fromLocal = storageLocal ? storageLocal.getItem(SESSION_STORAGE_KEY) : null;
        if (fromLocal) {
          return { session: normalizeSession(JSON.parse(fromLocal)), rememberMe: true };
        }
      } catch {
        // Corrupted JSON
      }
      return { session: null, rememberMe: false };
    }

    function isSessionExpired(session, skewSeconds = 30) {
      if (!session || !session.expires_at) return true;
      return nowFn() >= Number(session.expires_at) - skewSeconds;
    }

    function assertConfigured() {
      if (!config.configured) {
        throw new Error("Unified Identity is not configured (running in local-only mode).");
      }
      if (!fetchImpl) {
        throw new Error("Fetch API is unavailable.");
      }
    }

    async function apiFetch(path, init = {}, { auth = false, retryOn401 = true } = {}) {
      assertConfigured();
      const headers = new Headers(init.headers || {});
      headers.set("apikey", config.supabaseAnonKey);
      if (init.body && !(init.body instanceof Uint8Array) && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      if (auth) {
        const token = await getValidAccessToken();
        if (!token) {
          throw new Error("Authentication required.");
        }
        headers.set("Authorization", `Bearer ${token}`);
      }

      const url = `${config.supabaseUrl}${path}`;
      const res = await fetchImpl(url, { ...init, headers });

      if (res.status === 401 && auth && retryOn401 && currentSession && currentSession.refresh_token) {
        const refreshed = await refreshSession();
        if (refreshed && refreshed.access_token) {
          headers.set("Authorization", `Bearer ${refreshed.access_token}`);
          return fetchImpl(url, { ...init, headers });
        }
      }
      return res;
    }

    async function parseJsonSafe(res) {
      const text = await res.text();
      if (!text) return null;
      try {
        return JSON.parse(text);
      } catch {
        return { message: text };
      }
    }

    async function refreshSession() {
      if (refreshPromise) return refreshPromise;
      if (!currentSession || !currentSession.refresh_token || !config.configured) {
        clearStoredSession();
        notify("EXPIRED", null);
        return null;
      }

      refreshPromise = (async () => {
        try {
          const res = await apiFetch("/auth/v1/token?grant_type=refresh_token", {
            method: "POST",
            body: JSON.stringify({ refresh_token: currentSession.refresh_token })
          });
          const data = await parseJsonSafe(res);
          if (!res.ok || !data || !data.access_token) {
            clearStoredSession();
            notify("EXPIRED", null);
            return null;
          }
          const saved = saveSession(data, rememberMeState);
          notify("TOKEN_REFRESHED", saved);
          return saved;
        } catch {
          clearStoredSession();
          notify("EXPIRED", null);
          return null;
        } finally {
          refreshPromise = null;
        }
      })();

      return refreshPromise;
    }

    async function getValidAccessToken() {
      if (!currentSession) return "";
      if (isSessionExpired(currentSession, 30)) {
        const refreshed = await refreshSession();
        return refreshed ? refreshed.access_token : "";
      }
      return currentSession.access_token;
    }

    async function getOAuthSignInUrl(provider, { redirectTo } = {}) {
      assertConfigured();
      const { verifier, challenge, method } = await createPkcePair();
      try {
        if (storageSession) storageSession.setItem(PKCE_VERIFIER_KEY, verifier);
      } catch {
        // Ignore storage errors
      }
      const targetRedirect = redirectTo || (win && win.location ? `${win.location.origin}${win.location.pathname}` : "");
      const params = new URLSearchParams({
        provider: String(provider),
        code_challenge: challenge,
        code_challenge_method: method
      });
      if (targetRedirect) params.set("redirect_to", targetRedirect);
      return `${config.supabaseUrl}/auth/v1/authorize?${params.toString()}`;
    }

    async function exchangeCodeForSession(code, { rememberMe = false } = {}) {
      assertConfigured();
      const verifier = storageSession ? storageSession.getItem(PKCE_VERIFIER_KEY) : "";
      if (storageSession) storageSession.removeItem(PKCE_VERIFIER_KEY);
      if (!code || !verifier) {
        throw new Error("Missing PKCE authorization code or verifier.");
      }
      const res = await apiFetch("/auth/v1/token?grant_type=pkce", {
        method: "POST",
        body: JSON.stringify({ auth_code: String(code), code_verifier: verifier })
      });
      const data = await parseJsonSafe(res);
      if (!res.ok || !data || !data.access_token) {
        throw new Error((data && (data.error_description || data.msg || data.message)) || `PKCE exchange failed (${res.status})`);
      }
      const saved = saveSession(data, rememberMe);
      notify("SIGNED_IN", saved);
      return saved;
    }

    function scrubAuthParamsFromUrl() {
      if (!win || !win.location || !win.history || typeof win.history.replaceState !== "function") return;
      try {
        const url = new URL(win.location.href);
        let changed = false;
        for (const key of ["code", "state", "error", "error_description"]) {
          if (url.searchParams.has(key)) {
            url.searchParams.delete(key);
            changed = true;
          }
        }
        if (url.hash && /access_token=|refresh_token=/.test(url.hash)) {
          url.hash = "";
          changed = true;
        }
        if (changed) {
          win.history.replaceState({}, doc ? doc.title : "", url.pathname + url.search + url.hash);
        }
      } catch {
        // Ignore URL parsing errors
      }
    }

    async function restoreSession() {
      if (!config.configured) {
        clearStoredSession();
        return null;
      }

      // Check for PKCE ?code= callback first, and scrub URL immediately
      if (win && win.location && win.location.search) {
        const params = new URLSearchParams(win.location.search);
        const code = params.get("code");
        scrubAuthParamsFromUrl();
        if (code) {
          const remember = Boolean(storageLocal && storageLocal.getItem(REMEMBER_ME_KEY) === "1");
          return exchangeCodeForSession(code, { rememberMe: remember });
        }
      } else {
        scrubAuthParamsFromUrl();
      }

      const { session, rememberMe } = loadStoredSession();
      if (!session) return null;
      currentSession = session;
      rememberMeState = rememberMe;

      if (isSessionExpired(session, 30)) {
        const refreshed = await refreshSession();
        return refreshed;
      }

      scheduleAutoRefresh(session);
      notify("RESTORED", session);
      return session;
    }

    async function signUp({ email, password, data = {}, rememberMe = false }) {
      assertConfigured();
      const res = await apiFetch("/auth/v1/signup", {
        method: "POST",
        body: JSON.stringify({ email, password, data })
      });
      const payload = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error((payload && (payload.msg || payload.error_description || payload.message)) || `Sign up failed (${res.status})`);
      }
      if (payload && payload.access_token) {
        const saved = saveSession(payload, rememberMe);
        notify("SIGNED_IN", saved);
        return { session: saved, user: saved.user, confirmationRequired: false };
      }
      return { session: null, user: payload && payload.user ? payload.user : payload, confirmationRequired: true };
    }

    async function signInWithPassword({ email, password, rememberMe = false }) {
      assertConfigured();
      const res = await apiFetch("/auth/v1/token?grant_type=password", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });
      const payload = await parseJsonSafe(res);
      if (!res.ok || !payload || !payload.access_token) {
        throw new Error((payload && (payload.error_description || payload.msg || payload.message)) || `Sign in failed (${res.status})`);
      }
      const saved = saveSession(payload, rememberMe);
      notify("SIGNED_IN", saved);
      return saved;
    }

    async function resetPasswordForEmail(email, { redirectTo } = {}) {
      assertConfigured();
      const body = { email };
      if (redirectTo) body.redirect_to = redirectTo;
      const res = await apiFetch("/auth/v1/recover", {
        method: "POST",
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const payload = await parseJsonSafe(res);
        throw new Error((payload && (payload.msg || payload.message)) || `Password reset failed (${res.status})`);
      }
      return { ok: true };
    }

    async function updatePassword(newPassword) {
      assertConfigured();
      const res = await apiFetch(
        "/auth/v1/user",
        {
          method: "PUT",
          body: JSON.stringify({ password: String(newPassword || "") })
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error((data && (data.msg || data.message)) || `Password update failed (${res.status})`);
      }
      if (currentSession && data) {
        saveSession({ ...currentSession, user: data }, rememberMeState);
      }
      return data;
    }

    async function updateEmail(newEmail, { emailRedirectTo } = {}) {
      assertConfigured();
      const body = { email: String(newEmail || "").trim() };
      if (emailRedirectTo) body.email_redirect_to = emailRedirectTo;
      const res = await apiFetch(
        "/auth/v1/user",
        {
          method: "PUT",
          body: JSON.stringify(body)
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error((data && (data.msg || data.message)) || `Email update failed (${res.status})`);
      }
      return data;
    }

    async function resendConfirmation(email, { emailRedirectTo } = {}) {
      assertConfigured();
      const body = { type: "signup", email: String(email || "").trim() };
      if (emailRedirectTo) body.options = { email_redirect_to: emailRedirectTo };
      const res = await apiFetch("/auth/v1/resend", {
        method: "POST",
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const payload = await parseJsonSafe(res);
        if (res.status === 429) {
          const err = new Error("Email rate limit exceeded. Please wait before requesting another confirmation email.");
          err.status = 429;
          err.retryable = true;
          throw err;
        }
        throw new Error((payload && (payload.msg || payload.message)) || `Resend failed (${res.status})`);
      }
      return { ok: true };
    }

    async function updatePassword(newPassword) {
      assertConfigured();
      const res = await apiFetch(
        "/auth/v1/user",
        {
          method: "PUT",
          body: JSON.stringify({ password: String(newPassword || "") })
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error((data && (data.msg || data.message)) || `Password update failed (${res.status})`);
      }
      if (currentSession && data) {
        saveSession({ ...currentSession, user: data }, rememberMeState);
      }
      return data;
    }

    async function updateEmail(newEmail, { emailRedirectTo } = {}) {
      assertConfigured();
      const body = { email: String(newEmail || "").trim() };
      if (emailRedirectTo) body.email_redirect_to = emailRedirectTo;
      const res = await apiFetch(
        "/auth/v1/user",
        {
          method: "PUT",
          body: JSON.stringify(body)
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error((data && (data.msg || data.message)) || `Email update failed (${res.status})`);
      }
      return data;
    }

    async function signOut(scope = "local") {
      const normalizedScope = scope === "global" ? "global" : "local";
      const token = currentSession ? currentSession.access_token : "";
      clearStoredSession();
      if (config.configured && fetchImpl && token) {
        try {
          await fetchImpl(`${config.supabaseUrl}/auth/v1/logout?scope=${normalizedScope}`, {
            method: "POST",
            headers: {
              apikey: config.supabaseAnonKey,
              Authorization: `Bearer ${token}`
            }
          });
        } catch {
          // Best-effort remote logout; local session is already cleared
        }
      }
      notify("SIGNED_OUT", null);
      return { ok: true, scope: normalizedScope };
    }

    async function getProfile(userId) {
      const uid = userId || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) return null;
      const res = await apiFetch(`/rest/v1/profiles?id=eq.${encodeURIComponent(uid)}&select=*`, { method: "GET" }, { auth: true });
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error((data && data.message) || `Failed to load profile (${res.status})`);
      const row = Array.isArray(data) ? (data[0] || null) : data;
      return row ? { ...row, avatar_url: row.avatar_path || row.avatar_url || null } : null;
    }

    async function upsertProfile(profile) {
      const uid = (profile && profile.id) || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) throw new Error("User ID is required to save profile.");
      const avatarPath = profile.avatar_path || profile.avatar_url || null;
      const payload = {
        id: uid,
        username: String(profile.username || "").trim() || null,
        display_name: String(profile.display_name || "").trim() || null,
        bio: String(profile.bio || "").trim() || null,
        avatar_path: avatarPath ? String(avatarPath) : null,
        updated_at: new Date().toISOString()
      };
      const res = await apiFetch(
        "/rest/v1/profiles?on_conflict=id",
        {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=representation" },
          body: JSON.stringify(payload)
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error((data && data.message) || `Failed to save profile (${res.status})`);
      const row = Array.isArray(data) ? (data[0] || payload) : data;
      return row ? { ...row, avatar_url: row.avatar_path || row.avatar_url || null } : row;
    }

    async function getPreferences(userId) {
      const uid = userId || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) return null;
      const res = await apiFetch(`/rest/v1/user_preferences?user_id=eq.${encodeURIComponent(uid)}&select=*`, { method: "GET" }, { auth: true });
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error((data && data.message) || `Failed to load preferences (${res.status})`);
      return Array.isArray(data) ? (data[0] || null) : data;
    }

    async function upsertPreferences(prefs) {
      const uid = (prefs && prefs.user_id) || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) throw new Error("User ID is required to save preferences.");
      const payload = {
        user_id: uid,
        babel_history_enabled: prefs.babel_history_enabled !== false,
        updated_at: new Date().toISOString()
      };
      const res = await apiFetch(
        "/rest/v1/user_preferences?on_conflict=user_id",
        {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=representation" },
          body: JSON.stringify(payload)
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error((data && data.message) || `Failed to save preferences (${res.status})`);
      return Array.isArray(data) ? (data[0] || payload) : data;
    }

    async function createAvatarSignedUrl(objectPath, expiresIn = 3600) {
      const cleanPath = String(objectPath || "").replace(/^\/+/, "").replace(/^avatars\//, "");
      const res = await apiFetch(
        `/storage/v1/object/sign/avatars/${cleanPath}`,
        {
          method: "POST",
          body: JSON.stringify({ expiresIn })
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok || !data || !data.signedURL) {
        throw new Error((data && (data.message || data.error)) || `Failed to create avatar signed URL (${res.status})`);
      }
      if (/^https?:\/\//i.test(data.signedURL)) return data.signedURL;
      const prefix = data.signedURL.startsWith("/storage/v1") ? "" : "/storage/v1";
      return `${config.supabaseUrl}${prefix}${data.signedURL}`;
    }

    async function uploadAvatar(fileOrBytes, { mimeHint = "" } = {}) {
      const uid = currentSession && currentSession.user && currentSession.user.id;
      if (!uid) throw new Error("Sign in required to upload an avatar.");

      const validation = fileOrBytes instanceof Uint8Array || fileOrBytes instanceof ArrayBuffer
        ? { ...validateAvatarBytes(fileOrBytes, mimeHint), bytes: toUint8Array(fileOrBytes) }
        : await readAndValidateAvatarFile(fileOrBytes);

      if (!validation.ok) {
        throw new Error(validation.error);
      }

      const objectPath = `${uid}/avatar.${validation.ext}`;
      const res = await apiFetch(
        `/storage/v1/object/avatars/${objectPath}`,
        {
          method: "POST",
          headers: {
            "Content-Type": validation.mime,
            "x-upsert": "true"
          },
          body: validation.bytes
        },
        { auth: true }
      );
      if (!res.ok) {
        const errData = await parseJsonSafe(res);
        throw new Error((errData && (errData.message || errData.error)) || `Avatar upload failed (${res.status})`);
      }

      const signedUrl = await createAvatarSignedUrl(objectPath, 3600);
      return {
        path: `avatars/${objectPath}`,
        ext: validation.ext,
        mime: validation.mime,
        size: validation.size,
        signedUrl
      };
    }

    async function deleteAvatar(objectPath = "", userId) {
      const uid = userId || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) throw new Error("Sign in required to delete avatar.");
      const targets = [];
      if (objectPath) {
        targets.push(String(objectPath).replace(/^\/+/, "").replace(/^avatars\//, ""));
      } else {
        const listRes = await apiFetch(
          "/storage/v1/object/list/avatars",
          {
            method: "POST",
            body: JSON.stringify({ prefix: `${uid}/`, limit: 100, offset: 0 })
          },
          { auth: true }
        );
        const listData = await parseJsonSafe(listRes);
        if (!listRes.ok) {
          const err = new Error((listData && (listData.message || listData.error)) || `Avatar list failed (${listRes.status})`);
          err.retryable = true;
          err.stage = "storage_cleanup";
          throw err;
        }
        if (Array.isArray(listData)) {
          for (const item of listData) {
            if (item && item.name) targets.push(`${uid}/${item.name}`);
          }
        }
      }

      for (const relPath of targets) {
        const delRes = await apiFetch(`/storage/v1/object/avatars/${relPath}`, { method: "DELETE" }, { auth: true });
        if (!delRes.ok && delRes.status !== 404) {
          const delData = await parseJsonSafe(delRes);
          const err = new Error(`Avatar storage cleanup failed (${(delData && (delData.message || delData.error)) || delRes.status}). Retryable.`);
          err.retryable = true;
          err.stage = "storage_cleanup";
          throw err;
        }
      }

      const patchRes = await apiFetch(
        `/rest/v1/profiles?id=eq.${encodeURIComponent(uid)}`,
        {
          method: "PATCH",
          body: JSON.stringify({ avatar_path: null, updated_at: new Date().toISOString() })
        },
        { auth: true }
      );
      if (!patchRes.ok) {
        const patchData = await parseJsonSafe(patchRes);
        throw new Error((patchData && patchData.message) || `Failed to clear avatar_path (${patchRes.status})`);
      }
      return { ok: true, deletedPaths: targets };
    }

    async function deleteAccount() {
      const uid = currentSession && currentSession.user && currentSession.user.id;
      if (!uid) throw new Error("Sign in required to delete account.");
      await deleteAvatar("", uid);
      const res = await apiFetch(
        "/functions/v1/delete-account",
        {
          method: "POST",
          body: JSON.stringify({ confirm: true })
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        const err = new Error((data && (data.error || data.message)) || `Account deletion failed (${res.status})`);
        err.retryable = res.status >= 500 || Boolean(data && data.retryable);
        throw err;
      }
      clearStoredSession();
      notify("SIGNED_OUT", null);
      return { ok: true, deletedUserId: uid, ...(data || {}) };
    }

    async function listGlossaryTerms(userId) {
      const uid = userId || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) return [];
      const res = await apiFetch(
        `/rest/v1/babel_glossary_terms?user_id=eq.${encodeURIComponent(uid)}&order=created_at.desc&select=*`,
        { method: "GET" },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error((data && data.message) || `Failed to load cloud glossary (${res.status})`);
      return Array.isArray(data) ? data : [];
    }

    async function upsertGlossaryTerms(terms = [], userId) {
      const uid = userId || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) throw new Error("Sign in required.");
      const rows = (Array.isArray(terms) ? terms : [])
        .filter((t) => t && String(t.source || t.source_term || "").trim())
        .map((t) => ({
          user_id: uid,
          source_term: String(t.source || t.source_term).trim(),
          target_term: String(t.target || t.target_term || t.source || t.source_term).trim()
        }));
      if (!rows.length) return [];
      const res = await apiFetch(
        "/rest/v1/babel_glossary_terms?on_conflict=user_id,source_term",
        {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=representation" },
          body: JSON.stringify(rows)
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error((data && data.message) || `Failed to sync glossary (${res.status})`);
      return Array.isArray(data) ? data : rows;
    }

    async function deleteGlossaryTerm(sourceTerm, userId) {
      const uid = userId || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid || !sourceTerm) return;
      const res = await apiFetch(
        `/rest/v1/babel_glossary_terms?user_id=eq.${encodeURIComponent(uid)}&source_term=eq.${encodeURIComponent(sourceTerm)}`,
        { method: "DELETE" },
        { auth: true }
      );
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        throw new Error((data && data.message) || `Failed to delete glossary term (${res.status})`);
      }
    }

    async function listTranslationHistory(userId, limit = 25) {
      const uid = userId || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) return [];
      const res = await apiFetch(
        `/rest/v1/babel_translation_history?user_id=eq.${encodeURIComponent(uid)}&order=created_at.desc&limit=${Number(limit)}&select=*`,
        { method: "GET" },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error((data && data.message) || `Failed to load cloud history (${res.status})`);
      return Array.isArray(data) ? data : [];
    }

    async function insertTranslationHistory(entry, { historyEnabled = true, userId } = {}) {
      if (historyEnabled === false) {
        return { skipped: true, reason: "history_disabled" };
      }
      const uid = userId || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) return { skipped: true, reason: "unauthenticated" };
      const payload = {
        user_id: uid,
        source_lang: String(entry.src || entry.source_lang || "auto"),
        target_lang: String(entry.tgt || entry.target_lang || "es"),
        source_text: String(entry.source || entry.source_text || ""),
        translated_text: String(entry.target || entry.translated_text || entry.target_text || ""),
        engine: String(entry.engine || "unknown"),
        created_at: entry.ts ? new Date(entry.ts).toISOString() : new Date().toISOString()
      };
      const res = await apiFetch(
        "/rest/v1/babel_translation_history",
        {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify(payload)
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) throw new Error((data && data.message) || `Failed to save cloud history (${res.status})`);
      return { skipped: false, data: Array.isArray(data) ? data[0] : data };
    }

    async function clearTranslationHistory(userId) {
      const uid = userId || (currentSession && currentSession.user && currentSession.user.id);
      if (!uid) return;
      const res = await apiFetch(
        `/rest/v1/babel_translation_history?user_id=eq.${encodeURIComponent(uid)}`,
        { method: "DELETE" },
        { auth: true }
      );
      if (!res.ok) {
        const data = await parseJsonSafe(res);
        throw new Error((data && data.message) || `Failed to clear cloud history (${res.status})`);
      }
    }

    async function migrateLocalBatch({ glossary = [], history = [], fingerprint = "" } = {}) {
      const uid = currentSession && currentSession.user && currentSession.user.id;
      if (!uid) throw new Error("Sign in required to migrate local data.");
      const fp = String(
        fingerprint || `babel-${glossary.length}-${history.length}-${Date.now()}`
      ).slice(0, 128);
      const res = await apiFetch(
        "/rest/v1/rpc/migrate_local_batch",
        {
          method: "POST",
          body: JSON.stringify({
            p_product: "babel-translate",
            p_fingerprint: fp,
            p_payload: {
              glossary: Array.isArray(glossary) ? glossary : [],
              history: Array.isArray(history) ? history : []
            }
          })
        },
        { auth: true }
      );
      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error((data && (data.message || data.hint || data.details)) || `Migration failed (${res.status})`);
      }
      if (data && data.ok === false) {
        throw new Error(data.error || "Migration verification failed on server.");
      }
      return { verified: true, data };
    }

    return {
      isConfigured: () => config.configured,
      getConfig: () => ({ ...config }),
      getSession: () => currentSession,
      getUser: () => (currentSession ? currentSession.user : null),
      isRememberMe: () => rememberMeState,
      onAuthStateChange: (fn) => {
        if (typeof fn === "function") listeners.add(fn);
        return () => listeners.delete(fn);
      },
      restoreSession,
      refreshSession,
      getValidAccessToken,
      getOAuthSignInUrl,
      exchangeCodeForSession,
      signUp,
      signInWithPassword,
      resetPasswordForEmail,
      resendConfirmation,
      updatePassword,
      updateEmail,
      signOut,
      getProfile,
      upsertProfile,
      getPreferences,
      upsertPreferences,
      uploadAvatar,
      createAvatarSignedUrl,
      deleteAvatar,
      deleteAccount,
      listGlossaryTerms,
      upsertGlossaryTerms,
      deleteGlossaryTerm,
      listTranslationHistory,
      insertTranslationHistory,
      clearTranslationHistory,
      migrateLocalBatch,
      destroy: clearRefreshTimer
    };
  }

  return {
    SESSION_STORAGE_KEY,
    PKCE_VERIFIER_KEY,
    REMEMBER_ME_KEY,
    MAX_AVATAR_BYTES,
    readIdentityConfig,
    base64UrlEncode,
    generateCodeVerifier,
    deriveCodeChallenge,
    createPkcePair,
    validateAvatarBytes,
    readAndValidateAvatarFile,
    createIdentityClient
  };
});
