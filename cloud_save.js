// cloud_save.js — Elementals v7.7.26 Supabase Auth & Cloud Save Sync (Shared Client + Callsign Override Guard)
(function () {
  const SUPABASE_URL = "https://cofnphoqqfbbrtjroewa.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_fy6BNxmB2kM7x9zSUbTmYw_3rt5RCrJ";
  const PROFILE_OVERRIDE_KEY = "elementals_profile_override_v1";

  let sbClient = null;
  let currentUser = null;
  let saveTimer = null;

  function getClient() {
    if (sbClient) return sbClient;
    if (window.supabase && typeof window.supabase.createClient === "function") {
      sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return sbClient;
  }

  function applyLocalProfileOverride(saveObj) {
    if (!saveObj || typeof saveObj !== "object") return saveObj;
    try {
      const raw = localStorage.getItem(PROFILE_OVERRIDE_KEY);
      if (!raw) return saveObj;
      const ov = JSON.parse(raw);
      if (!ov || !ov.updatedAt) return saveObj;
      if (currentUser && ov.userId && ov.userId !== currentUser.id) return saveObj;
      if (!saveObj.achievements || typeof saveObj.achievements !== "object") saveObj.achievements = {};
      if (!saveObj.achievements.profile || typeof saveObj.achievements.profile !== "object") saveObj.achievements.profile = {};
      const prof = saveObj.achievements.profile;
      const cloudProfileTs = Number(prof._profileUpdatedAt || 0);
      if (Number(ov.updatedAt) >= cloudProfileTs) {
        if (ov.callsign) prof.callsign = ov.callsign;
        if (ov.equippedBadge) prof.equippedBadge = ov.equippedBadge;
        if (ov.equippedTitle) prof.equippedTitle = ov.equippedTitle;
        if (ov.equippedFrame) prof.equippedFrame = ov.equippedFrame;
        if (ov.equippedBackground) prof.equippedBackground = ov.equippedBackground;
        if (ov.equippedFont) prof.equippedFont = ov.equippedFont;
        if (ov.equippedColor) prof.equippedColor = ov.equippedColor;
        prof._profileUpdatedAt = Number(ov.updatedAt);
      }
    } catch (_) {}
    return saveObj;
  }

  function setStatus(msg, isError = false) {
    const el = document.getElementById("cloud-auth-status");
    if (!el) return;
    el.textContent = msg;
    el.style.color = isError ? "#f87171" : "#4ade80";
  }

  function updateAccountUi() {
    const loggedOutView = document.getElementById("cloud-auth-logged-out");
    const loggedInView = document.getElementById("cloud-auth-logged-in");
    const userEmailEl = document.getElementById("cloud-user-email");

    if (currentUser) {
      if (loggedOutView) loggedOutView.style.display = "none";
      if (loggedInView) loggedInView.style.display = "flex";
      if (userEmailEl) userEmailEl.textContent = currentUser.email || "Player";
    } else {
      if (loggedOutView) loggedOutView.style.display = "flex";
      if (loggedInView) loggedInView.style.display = "none";
    }
  }

  async function saveToCloud(dataObj) {
    const client = getClient();
    if (!client || !currentUser || !dataObj) return { ok: false };
    try {
      applyLocalProfileOverride(dataObj);
      const payload = {
        user_id: currentUser.id,
        save_data: dataObj,
        updated_at: new Date().toISOString()
      };
      const { error } = await client
        .from("saves")
        .upsert(payload, { onConflict: "user_id" });
      if (error) {
        console.warn("[CloudSave] upsert error:", error.message);
        return { ok: false, error: error.message };
      }
      return { ok: true };
    } catch (err) {
      console.warn("[CloudSave] upsert exception:", err);
      return { ok: false, error: String(err && err.message || err) };
    }
  }

  function scheduleSaveToCloud(dataObj) {
    if (!currentUser || !dataObj) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveToCloud(dataObj);
    }, 900);
  }

  async function loadFromCloud(applyToGame = true) {
    const client = getClient();
    if (!client || !currentUser) return null;
    try {
      const { data, error } = await client
        .from("saves")
        .select("save_data, updated_at")
        .eq("user_id", currentUser.id)
        .maybeSingle();
      if (error) {
        console.warn("[CloudSave] load error:", error.message);
        return null;
      }
      if (data && data.save_data) {
        const mergedCloud = applyLocalProfileOverride(data.save_data);
        if (applyToGame && typeof window.writeLocalSave === "function") {
          window.writeLocalSave(mergedCloud);
          if (typeof window.syncPartyMaxStats === "function") window.syncPartyMaxStats(false);
          if (typeof window.updateBoardHud === "function") window.updateBoardHud();
        }
        return mergedCloud;
      }
      return null;
    } catch (err) {
      console.warn("[CloudSave] load exception:", err);
      return null;
    }
  }

  async function signUp(email, password) {
    const client = getClient();
    if (!client) {
      setStatus("❌ Cloud SDK not loaded yet. Check your internet connection.", true);
      return;
    }
    if (!email || !password || password.length < 6) {
      setStatus("❌ Enter a valid email and a password (6+ characters).", true);
      return;
    }
    setStatus("Creating account...");
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) {
      setStatus(`❌ ${error.message}`, true);
      return;
    }
    if (data && data.session && data.user) {
      currentUser = data.user;
      updateAccountUi();
      if (window.saveData) {
        await saveToCloud(window.saveData);
      }
      setStatus("✅ Account created & current save synced to the cloud!");
    } else {
      setStatus("✅ Account created! Check your email to confirm, then Log In.");
    }
  }

  async function signIn(email, password) {
    const client = getClient();
    if (!client) {
      setStatus("❌ Cloud SDK not loaded yet. Check your internet connection.", true);
      return;
    }
    if (!email || !password) {
      setStatus("❌ Enter your email and password.", true);
      return;
    }
    setStatus("Signing in...");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      setStatus(`❌ ${error.message}`, true);
      return;
    }
    currentUser = data.user;
    updateAccountUi();
    const cloudData = await loadFromCloud(true);
    if (cloudData) {
      setStatus("✅ Signed in! Cloud save loaded — tap CONTINUE.");
      if (typeof window.showToast === "function") window.showToast("☁️ Cloud save loaded!");
    } else {
      setStatus("✅ Signed in! No cloud save yet — start a game or tap Sync Now.");
    }
  }

  async function signOut() {
    const client = getClient();
    if (!client) return;
    await client.auth.signOut();
    currentUser = null;
    updateAccountUi();
    setStatus("Signed out. Local saves still work on this device.");
  }

  async function init() {
    const client = getClient();
    if (!client) return;

    try {
      const { data } = await client.auth.getSession();
      if (data && data.session && data.session.user) {
        currentUser = data.session.user;
        updateAccountUi();
        await loadFromCloud(true);
      }
    } catch (_) {}

    client.auth.onAuthStateChange((_event, session) => {
      currentUser = session && session.user ? session.user : null;
      updateAccountUi();
    });

    const btnLogin = document.getElementById("btn-cloud-login");
    const btnSignup = document.getElementById("btn-cloud-signup");
    const btnLogout = document.getElementById("btn-cloud-logout");
    const btnSyncNow = document.getElementById("btn-cloud-sync-now");
    const emailInput = document.getElementById("cloud-email-input");
    const passInput = document.getElementById("cloud-password-input");

    if (btnLogin) {
      btnLogin.addEventListener("click", () => {
        signIn((emailInput && emailInput.value || "").trim(), (passInput && passInput.value || ""));
      });
    }
    if (btnSignup) {
      btnSignup.addEventListener("click", () => {
        signUp((emailInput && emailInput.value || "").trim(), (passInput && passInput.value || ""));
      });
    }
    if (btnLogout) {
      btnLogout.addEventListener("click", signOut);
    }
    if (btnSyncNow) {
      btnSyncNow.addEventListener("click", async () => {
        if (!currentUser || !window.saveData) return;
        setStatus("Syncing to cloud...");
        const res = await saveToCloud(window.saveData);
        if (res.ok) {
          setStatus("✅ Save synced to cloud!");
          if (typeof window.showToast === "function") window.showToast("☁️ Cloud save updated!");
        } else {
          setStatus(`❌ Sync failed: ${res.error || "Unknown error"}`, true);
        }
      });
    }
  }

  window.CloudSave = {
    init,
    getClient,
    saveToCloud,
    scheduleSaveToCloud,
    loadFromCloud,
    applyLocalProfileOverride,
    PROFILE_OVERRIDE_KEY,
    signIn,
    signUp,
    signOut,
    getUser: () => currentUser
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
