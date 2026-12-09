/* =====================================================================
   ACCOUNT: sign up, log in, log out, forgot password, and a wishlist
   of beans saved to the account (Supabase table "wishlist", see
   supabase-setup.sql).
   Uses Supabase Auth (js/vendor/supabase.js + js/config.js).
   Supabase stores the accounts and keeps passwords hashed; this site
   never sees or stores a password itself. The visitor's display name
   is kept in the account's user_metadata ("name").
   ===================================================================== */
const Account = (() => {
  const $ = (s) => document.querySelector(s);
  const configured = typeof SUPABASE_URL === "string" && /^https:\/\/.+/.test(SUPABASE_URL) && SUPABASE_ANON_KEY;
  let sb = null, user = null, view = "login";      // login | signup | forgot | recover
  let wish = new Set();                              // bean ids in the logged-in user's wishlist
  const changed = () => window.dispatchEvent(new Event("account:changed"));

  /* ---------- Wishlist ---------- */
  async function loadWishlist() {
    wish = new Set();
    if (user) {
      const { data, error } = await sb.from("wishlist").select("bean_id");
      if (error) say("Couldn't load your wishlist: " + error.message, true);
      else wish = new Set(data.map((r) => r.bean_id));
    }
    renderWishlist(); changed();
  }
  async function toggleWish(beanId) {
    if (!user) {
      location.hash = "account";
      setTimeout(() => say(configured ? "Log in or create an account to save beans to your wishlist." : "Accounts are not switched on yet.", !configured), 0);
      return;
    }
    const on = !wish.has(beanId);
    on ? wish.add(beanId) : wish.delete(beanId);          // show it at once, undo if the save fails
    renderWishlist(); changed();
    const { error } = on
      ? await sb.from("wishlist").insert({ user_id: user.id, bean_id: beanId })
      : await sb.from("wishlist").delete().eq("user_id", user.id).eq("bean_id", beanId);
    if (error && !(on && error.code === "23505")) {       // 23505 = already saved
      on ? wish.delete(beanId) : wish.add(beanId);
      renderWishlist(); changed();
      location.hash = "account"; setTimeout(() => say("Couldn't update your wishlist: " + error.message, true), 0);
    }
  }
  function renderWishlist() {
    const list = BEANS.filter((b) => wish.has(b.id)).sort((a, b) => a.name.localeCompare(b.name));
    $("#acct-wish-count").textContent = list.length ? `${list.length} bean${list.length === 1 ? "" : "s"}` : "";
    $("#acct-wish").innerHTML = list.length ? list.map((b) => BeanCard(b, true)).join("")
      : `<div class="empty">No beans yet. Press “♡ Add to wishlist” on any bean. <a href="#beans">Explore beans</a></div>`;
    const n = $("#menu-wish-count"); if (n) n.textContent = list.length ? `(${list.length})` : "";
    $("#menu-wish").hidden = !user;
  }

  const say = (text, bad) => { const m = $("#acct-msg"); m.textContent = text || ""; m.classList.toggle("err", !!bad); };
  const busy = (form, on) => form.querySelectorAll("button, input").forEach((x) => (x.disabled = on));
  const nameOf = (u) => (u && u.user_metadata && u.user_metadata.name) || (u && u.email) || "";
  const siteUrl = () => location.origin + location.pathname;     // where email links come back to

  function setView(v) {
    view = v;
    $("#acct-tabs").hidden = !!user || v === "recover";
    document.querySelectorAll("[data-acct-tab]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.acctTab === v || (v === "forgot" && b.dataset.acctTab === "login")));
    document.querySelectorAll("[data-acct-view]").forEach((f) => (f.hidden = user ? f.dataset.acctView !== "profile" : f.dataset.acctView !== v));
    $("#account-title").textContent = user ? "Your account" : { login: "Log in", signup: "Create an account", forgot: "Reset your password", recover: "Choose a new password" }[v];
  }
  function render() {
    const link = $("#menu-account");
    link.textContent = user ? `Account · ${nameOf(user)}` : "Log in / Sign up";
    if (user) {
      $("#acct-name").textContent = nameOf(user);
      $("#acct-email").textContent = user.email || "";
      $("#acct-since").textContent = user.created_at ? formatDate(user.created_at.slice(0, 10)) : "";
      $("#acct-confirmed").textContent = user.email_confirmed_at ? "Confirmed" : "Waiting for confirmation";
    }
    setView(user ? "profile" : view === "profile" ? "login" : view);
  }

  async function onLogin(ev) {
    ev.preventDefault(); const f = ev.target; busy(f, true); say("Logging in…");
    const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
    busy(f, false);
    $("#acct-resend").hidden = true;
    if (error && /not confirmed/i.test(error.message)) {
      $("#acct-resend").hidden = false;
      return say("This email isn't confirmed yet. Open the confirmation link in the email from Supabase (check spam), or press Resend.", true);
    }
    if (error) return say(error.message === "Invalid login credentials" ? "Email or password is not right. If you just signed up, confirm your email first." : error.message, true);
    f.reset(); say("You're logged in.");
  }
  async function onSignup(ev) {
    ev.preventDefault(); const f = ev.target;
    if (f.password.value.length < 8) return say("Use a password of at least 8 characters.", true);
    if (f.password.value !== f.password2.value) return say("The two passwords don't match.", true);
    busy(f, true); say("Creating your account…");
    const { data, error } = await sb.auth.signUp({
      email: f.email.value.trim(), password: f.password.value,
      options: { data: { name: f.name.value.trim() }, emailRedirectTo: siteUrl() }
    });
    busy(f, false);
    if (error) return say(error.message, true);
    f.reset();
    if (data.session) return say("Account created. You're logged in.");
    setView("login");
    say("Almost done: we sent you an email. Open the link in it to confirm your account, then log in.");
  }
  async function onForgot(ev) {
    ev.preventDefault(); const f = ev.target; busy(f, true); say("Sending…");
    const { error } = await sb.auth.resetPasswordForEmail(f.email.value.trim(), { redirectTo: siteUrl() });
    busy(f, false);
    if (error) return say(error.message, true);
    say("If that email has an account, a reset link is on its way. Open it on this device.");
  }
  async function onRecover(ev) {
    ev.preventDefault(); const f = ev.target;
    if (f.password.value.length < 8) return say("Use a password of at least 8 characters.", true);
    busy(f, true);
    const { error } = await sb.auth.updateUser({ password: f.password.value });
    busy(f, false);
    if (error) return say(error.message, true);
    f.reset(); view = "login"; render(); say("Password changed. You're logged in.");
  }
  async function onName(ev) {
    ev.preventDefault(); const f = ev.target; busy(f, true);
    const { data, error } = await sb.auth.updateUser({ data: { name: f.name.value.trim() } });
    busy(f, false);
    if (error) return say(error.message, true);
    user = data.user; render(); f.reset(); say("Name saved.");
  }

  async function init() {
    document.addEventListener("click", (ev) => {
      const t = ev.target.closest("[data-wish]"); if (!t) return;
      ev.preventDefault(); toggleWish(t.dataset.wish);
    });
    if (!configured) {
      $("#acct-off").hidden = false;
      document.querySelectorAll("#account-box form, #acct-tabs").forEach((x) => (x.hidden = true));
      return;
    }
    if (!window.supabase) { $("#acct-off").hidden = false; $("#acct-off").textContent = "The account service could not load. Check your connection and reload."; return; }
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true } });
    sb.auth.onAuthStateChange((event, session) => {
      const before = user && user.id;
      user = session ? session.user : null;
      if ((user && user.id) !== before) setTimeout(loadWishlist, 0);
      if (event === "PASSWORD_RECOVERY") { view = "recover"; location.hash = "account"; }
      setTimeout(render, 0);
    });
    const { data, error: sessErr } = await sb.auth.getSession();
    user = data.session ? data.session.user : null;
    // A confirm or reset link comes back as ?code=…; tidy the address once Supabase has read it.
    if (/[?&](code|error)=/.test(location.search)) {
      const err = new URLSearchParams(location.search).get("error_description");
      history.replaceState(null, "", location.pathname + "#account");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      if (err) say(err + " Ask for a new link, or log in if you already confirmed.", true);
      else if (user && view !== "recover") say("Your email is confirmed. You're logged in.");
      else if (!user) say("Your email is confirmed. Log in below with your email and password.");
    }
    render(); loadWishlist();

    $("#acct-login").addEventListener("submit", onLogin);
    $("#acct-signup").addEventListener("submit", onSignup);
    $("#acct-forgot").addEventListener("submit", onForgot);
    $("#acct-recover").addEventListener("submit", onRecover);
    $("#acct-rename").addEventListener("submit", onName);
    document.addEventListener("click", async (ev) => {
      const t = ev.target.closest("[data-acct-tab], #acct-forgot-link, #acct-back, #acct-logout, #acct-resend");
      if (!t) return;
      ev.preventDefault(); say("");
      if (t.dataset.acctTab) setView(t.dataset.acctTab);
      if (t.id === "acct-forgot-link") setView("forgot");
      if (t.id === "acct-back") setView("login");
      if (t.id === "acct-resend") {
        const email = $("#acct-login").email.value.trim();
        if (!email) return say("Type your email above first.", true);
        const { error } = await sb.auth.resend({ type: "signup", email, options: { emailRedirectTo: siteUrl() } });
        return error ? say(error.message, true) : say("Sent a new confirmation email to " + email + ".");
      }
      if (t.id === "acct-logout") { await sb.auth.signOut(); user = null; view = "login"; render(); say("You're logged out."); }
    });
  }
  return { init, has: (beanId) => wish.has(beanId) };
})();
