(() => {
  let translations = {};
  let supportedLanguages = ["en"];
  let availableLanguages = [];
  const root = document.documentElement;
  const pageRoot = document.getElementById("pageRoot");
  const pendingText = { en: "Working…", fr: "Traitement…" };
  let currentPage = "home";
  let currentSettings = { theme: "system", language: "auto", sidebarCollapsed: false };
  let selectedFolder = "";
  let validatedMod = null;
  let currentLanguage = "en";
  let steamState = null;
  let publishedItems = [];
  let publishing = false;
  let customPreview = "";
  let appVersion = "";
  let nativeLanguage = "";
  const inFlight = new Map();

  // The language reported by the system, or English when the application does not have it.
  const systemLanguage = () => {
    const code = (nativeLanguage || navigator.language || "en").slice(0, 2).toLowerCase();
    return supportedLanguages.includes(code) ? code : "en";
  };
  const actualTheme = theme => theme === "system"
    ? (window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark")
    : theme;

  function t(key) {
    return translations[key] ?? key;
  }

  function tf(key, ...values) {
    return values.reduce((value, item, index) => value.replace(`{${index}}`, String(item)), t(key));
  }

  async function loadTranslations(language = currentSettings.language) {
    const result = await native("getTranslations", { language });
    translations = result.translations || {};
    currentLanguage = result.language || "en";
    availableLanguages = result.availableLanguages || [{ code: "en", name: "English" }];
    supportedLanguages = availableLanguages.map(item => item.code);
    updateLanguageOptions(availableLanguages);
    return currentLanguage;
  }

  function updateLanguageOptions(languages) {
    const select = pageRoot.querySelector("#languageSelect");
    if (!select) return;

    const selected = currentSettings.language || "auto";
    const options = [new Option(t("systemDefault"), "auto")];
    for (const language of languages) {
      options.push(new Option(language.name, language.code));
    }

    select.replaceChildren(...options);
    select.value = [...select.options].some(option => option.value === selected)
      ? selected
      : "auto";
  }

  function translatePage() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const value = t(el.dataset.i18n);
      if (value) el.textContent = value;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
      const value = t(el.dataset.i18nPlaceholder);
      if (value) el.placeholder = value;
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach(el => {
      const value = t(el.dataset.i18nAriaLabel);
      if (value) el.setAttribute("aria-label", value);
    });
    document.documentElement.lang = currentLanguage;
    renderAccount();
    renderLicense();
    if (appVersion) {
      document.querySelector(".app-footer span").textContent = `DCTPublisher ${appVersion}`;
      document.querySelectorAll(".version-chip").forEach(chip => { chip.textContent = appVersion; });
    }
  }

  function applyTheme(theme) {
    currentSettings.theme = theme;
    root.dataset.theme = actualTheme(theme);
    document.querySelectorAll("[data-theme-choice]").forEach(button => {
      button.classList.toggle("selected", button.dataset.themeChoice === theme);
    });
  }

  function toast(message) {
    const region = document.getElementById("toastRegion");
    const item = document.createElement("div");
    item.className = "toast";
    item.textContent = message;
    region.appendChild(item);
    window.setTimeout(() => item.remove(), Math.min(10000, 3000 + String(message).length * 50));
  }

  window.showToast = toast;

  function renderAccount() {
    if (!steamState) return;
    const connected = steamState.status === "connected";
    const persona = connected ? steamState.personaName : "";
    const offline = t("accountOffline");
    const online = t("accountOnline");

    document.getElementById("steamDot").classList.toggle("offline", !connected);
    document.getElementById("steamStatusText").textContent = connected ? online : offline;
    const name = document.getElementById("steamAccountName");
    name.textContent = persona || t("steamAccount");
    const row = name.closest(".profile-row");
    row.title = steamState.message || "";
    row.querySelector("small").textContent = connected ? `ID ${steamState.steamId}` : offline;
    row.querySelector(".avatar").textContent = persona ? [...persona][0].toUpperCase() : "?";
  }

  // Identical read requests made at the same time share one native call.
  function request(command, data) {
    if (!["getSteamStatus", "getSubscriptions", "getPublishedMods", "checkUpdate"].includes(command))
      return window.DCTBridge.send(command, data);
    const key = command + JSON.stringify(data);
    if (!inFlight.has(key))
      inFlight.set(key, window.DCTBridge.send(command, data).finally(() => inFlight.delete(key)));
    return inFlight.get(key);
  }

  function renderLicense() {
    const overlay = document.getElementById("licenseOverlay");
    const status = steamState?.status;
    const blocked = status === "no_license" || status === "license_unverified";
    overlay.classList.toggle("hidden", !blocked);
    document.querySelectorAll(".sidebar, .main-area").forEach(el => { el.inert = blocked; });
    if (!blocked) return;
    document.getElementById("licenseTitle").textContent = t("runtime001");
    document.getElementById("licenseText").textContent = (status === "no_license"
      ? t("runtime002")
      : t("runtime003"))
      + " " + t("runtime004");
    document.getElementById("licenseStore").textContent = t("runtime005");
    document.getElementById("licenseRetry").textContent = t("runtime006");
  }

  async function checkForUpdate(manual = false) {
    try {
      const update = await native("checkUpdate", manual ? { force: true } : {});
      if (manual) {
        toast(update.error ? t("runtime007") + update.error
          : update.available ? tf("runtime008", update.latest)
          : t("runtime009"));
      }
      if (!update.available) return;
      const banner = document.getElementById("updateBanner");
      banner.querySelector("span").textContent = tf("runtime010", update.latest);
      const button = banner.querySelector("button");
      button.textContent = update.canInstall ? t("runtime011") : t("runtime012");
      button.onclick = async () => {
        if (publishing) { toast(t("runtime013")); return; }
        button.disabled = true;
        try {
          await native(update.canInstall ? "installUpdate" : "openPage", update.canInstall ? {} : { page: "releases" });
        } catch (error) { toast(error.message); }
        button.disabled = false;
      };
      banner.classList.remove("hidden");
    } catch (error) {
      console.warn("Update check failed:", error);
    }
  }

  async function native(command, data = {}) {
    const result = await request(command, data);
    const status = command === "getSettings" ? result?.steam
      : command === "getSteamStatus" ? result : null;
    if (status) {
      steamState = status;
      renderAccount();
      renderLicense();
    }
    return result;
  }

  async function saveSettings() {
    try {
      await native("saveSettings", currentSettings);
      toast(t("settingsSaved"));
    } catch (error) {
      toast(error.message);
    }
  }

  // Keep each page's live DOM instead of rebuilding it on every navigation.
  // Moving nodes into a DocumentFragment preserves form values, scroll position and listeners.
  const pageCache = new Map();
  const initializedPages = new Set();

  function navigate(page) {
    if (!["home", "my-mods", "upload-workshop", "settings"].includes(page)) page = "home";
    if (currentPage && currentPage !== page && pageRoot.childNodes.length) {
      const previous = document.createDocumentFragment();
      while (pageRoot.firstChild) previous.append(pageRoot.firstChild);
      pageCache.set(currentPage, previous);
    }

    currentPage = page;
    const cachedPage = pageCache.get(page);
    if (cachedPage) {
      pageRoot.replaceChildren(cachedPage);
    } else {
      const template = document.getElementById(`tpl-${page}`);
      pageRoot.replaceChildren(template.content.cloneNode(true));
    }

    document.querySelectorAll("[data-page]").forEach(link => {
      link.classList.toggle("active", link.dataset.page === page);
    });
    document.getElementById("sidebar")?.classList.remove("mobile-open");
    translatePage();

    // Page setup attaches listeners and is therefore performed only on first creation.
    if (!initializedPages.has(page)) {
      if (page === "upload-workshop") setupUploadPage();
      if (page === "settings") setupSettingsPage();
      if (page === "home" || page === "my-mods") setupSearch();
      initializedPages.add(page);
    }

    // Cached Workshop cards are visible immediately; refresh their data in the background.
    if (page === "home" || page === "my-mods") {
      loadWorkshopItems(page === "home" ? "subscriptions" : "published")
        .catch(error => toast(error.message));
    }
    location.hash = page;
  }

  function formatSubscribers(value) {
    if (value == null || !Number.isFinite(Number(value))) return "—";
    const count = Number(value);
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(count >= 10_000_000 ? 0 : 1).replace(/\.0$/, "")}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(count >= 10_000 ? 0 : 1).replace(/\.0$/, "")}k`;
    return String(Math.trunc(count));
  }

  function renderWorkshopItems(items, gridId, emptyId) {
    const grid = pageRoot.querySelector(`#${gridId}`);
    const empty = pageRoot.querySelector(`#${emptyId}`);
    if (!grid || !empty) return;
    const fragment = document.createDocumentFragment();
    const list = Array.isArray(items) ? items : [];
    list.forEach(item => {
      const card = document.createElement("article");
      card.className = "workshop-addon-card";
      card.dataset.search = normalizeSearch(`${item.title || ""} ${item.description || ""}`);
      card.dataset.subscribers = item.subscribers == null ? "" : String(Number(item.subscribers) || 0);
      card.dataset.updatedAt = String(Number(item.updatedAt) || 0);
      const itemTags = Array.isArray(item.tags) ? item.tags
        : String(item.tags || "").split(/[;,]/);
      card.dataset.tags = itemTags.map(tag => String(tag).trim()).filter(Boolean).join("|");
      const stats = document.createElement("div");
      stats.className = "workshop-addon-stats";
      const state = document.createElement("span");
      state.className = "workshop-addon-state";
      const dot = document.createElement("i");
      dot.className = "workshop-addon-dot";
      state.append(dot, document.createTextNode(gridId === "homeGrid" ? t("runtime014") : t("runtime015")));
      const itemId = document.createElement("span");
      itemId.className = "workshop-addon-category";
      itemId.textContent = `ID ${item.workshopId || "—"}`;
      stats.append(state, itemId);

      const preview = document.createElement("div");
      preview.className = "workshop-addon-preview";
      const subscribers = document.createElement("span");
      subscribers.className = "workshop-addon-subscribers";
      subscribers.textContent = `${formatSubscribers(item.subscribers)} ${t("runtime016")}`;
      subscribers.title = item.subscribers == null ? t("runtime017") : `${item.subscribers} ${t("runtime018")}`;
      preview.append(subscribers);
      if (item.previewUrl) {
        const image = document.createElement("img");
        image.alt = "";
        image.loading = "lazy";
        image.src = item.previewUrl;
        image.style.cssText = "width:100%;height:100%;object-fit:cover";
        image.onerror = () => image.remove();
        preview.append(image);
      } else {
        const logo = document.createElement("div");
        logo.className = "workshop-mod-logo";
        logo.textContent = "DCT";
        preview.append(logo);
      }

      // Opens the item's own page on the Steam Workshop; hidden when there is no real ID yet.
      if (/^\d+$/.test(String(item.workshopId)) && item.workshopId !== "0") {
        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.className = "workshop-addon-open";
        openButton.title = t("openWorkshopPage");
        openButton.setAttribute("aria-label", t("openWorkshopPage"));
        openButton.dataset.workshopId = String(item.workshopId);
        openButton.innerHTML = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 14 20 4M19 13v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/></svg>';
        preview.append(openButton);
      }

      const title = document.createElement("h2");
      title.textContent = item.title || `Workshop item ${item.workshopId}`;
      const description = document.createElement("p");
      description.className = "workshop-addon-author";
      description.textContent = item.description || "";
      card.append(stats, preview, title, description);
      fragment.append(card);
    });
    grid.replaceChildren(fragment);
    const count = pageRoot.querySelector(".home-count");
    if (count) count.textContent = String(list.length);
    if (list.length === 0 && steamState?.status === "connected") {
      const home = gridId === "homeGrid";
      empty.querySelector("h3").textContent = home
        ? t("runtime019") : t("runtime020");
      empty.querySelector("p").textContent = home
        ? t("runtime021")
        : t("runtime022");
    }
    empty.classList.toggle("hidden", list.length > 0);
    const searchInput = pageRoot.querySelector('input[type="search"]');
    if (searchInput) searchInput.dispatchEvent(new Event("input", { bubbles: true }));
  }

  async function loadWorkshopItems(kind, force = false) {
    if (steamState && steamState.status !== "connected") return;
    const home = kind === "subscriptions";
    const empty = pageRoot.querySelector(home ? "#homeEmpty" : "#myModsEmpty");
    const count = pageRoot.querySelector(".home-count");
    if (count?.textContent === "0") { empty?.classList.add("hidden"); count.textContent = "…"; }
    let result;
    try {
      result = await native(home ? "getSubscriptions" : "getPublishedMods", force ? { force } : {});
    } catch (error) {
      if (count) count.textContent = "0";
      empty?.classList.remove("hidden");
      throw error;
    }
    renderWorkshopItems(result.items || [], home ? "homeGrid" : "myModsGrid", home ? "homeEmpty" : "myModsEmpty");
  }

  function normalizeSearch(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase();
  }

  function setupSearch() {
    const input = pageRoot.querySelector('input[type="search"]');
    const grid = pageRoot.querySelector(".workshop-addon-grid");
    if (!input || !grid) return;

    const isHome = currentPage === "home";
    const tagFilter = isHome ? pageRoot.querySelector("#homeTagFilter") : null;
    const sortSelect = isHome ? pageRoot.querySelector("#homeSort") : null;
    const noResults = isHome ? pageRoot.querySelector("#homeNoResults") : null;
    const count = pageRoot.querySelector(".home-count");

    const updateTagOptions = () => {
      if (!tagFilter) return;
      const selected = tagFilter.value || "all";
      const tags = new Map();
      grid.querySelectorAll(".workshop-addon-card").forEach(card => {
        (card.dataset.tags || "").split("|").filter(Boolean).forEach(tag => {
          const key = normalizeSearch(tag);
          if (key && !tags.has(key)) tags.set(key, tag);
        });
      });
      tagFilter.replaceChildren();
      const all = document.createElement("option");
      all.value = "all";
      all.textContent = t("allTags");
      tagFilter.append(all);
      [...tags.entries()].sort((a,b) => a[1].localeCompare(b[1], currentLanguage))
        .forEach(([key,label]) => {
          const option = document.createElement("option");
          option.value = key;
          option.textContent = label;
          tagFilter.append(option);
        });
      tagFilter.value = [...tagFilter.options].some(option => option.value === selected) ? selected : "all";
    };

    const applyFilters = () => {
      updateTagOptions();
      const query = normalizeSearch(input.value);
      const selectedTag = tagFilter?.value || "all";
      const sort = sortSelect?.value || "recent";
      const cards = [...grid.querySelectorAll(".workshop-addon-card")];
      let visible = 0;
      const ordered = cards.sort((a,b) => {
        if (sort === "subscribers") {
          const av = a.dataset.subscribers === "" ? -1 : Number(a.dataset.subscribers);
          const bv = b.dataset.subscribers === "" ? -1 : Number(b.dataset.subscribers);
          return bv - av || a.querySelector("h2").textContent.localeCompare(b.querySelector("h2").textContent);
        }
        if (sort === "title")
          return a.querySelector("h2").textContent.localeCompare(b.querySelector("h2").textContent, currentLanguage);
        return Number(b.dataset.updatedAt || 0) - Number(a.dataset.updatedAt || 0);
      });
      ordered.forEach(card => {
        const matchesText = !query || (card.dataset.search || "").includes(query);
        const matchesTag = selectedTag === "all" ||
          (card.dataset.tags || "").split("|").some(tag => normalizeSearch(tag) === selectedTag);
        const match = matchesText && matchesTag;
        card.classList.toggle("hidden", !match);
        if (match) visible++;
        grid.append(card);
      });
      if (count) count.textContent = String(visible);
      if (noResults) noResults.classList.toggle("hidden", cards.length === 0 || visible !== 0);
      const empty = pageRoot.querySelector(isHome ? "#homeEmpty" : "#myModsEmpty");
      if (empty && cards.length > 0) empty.classList.add("hidden");
    };

    input.addEventListener("input", applyFilters);
    tagFilter?.addEventListener("change", applyFilters);
    sortSelect?.addEventListener("change", applyFilters);
    pageRoot.querySelector("#homeResetFilters")?.addEventListener("click", () => {
      input.value = "";
      if (tagFilter) tagFilter.value = "all";
      if (sortSelect) sortSelect.value = "recent";
      applyFilters();
    });
    updateTagOptions();
    applyFilters();

    grid.addEventListener("click", event => {
      const button = event.target.closest(".workshop-addon-open[data-workshop-id]");
      if (!button || !grid.contains(button)) return;
      event.stopPropagation();
      native("openPage", { page: "workshop", id: button.dataset.workshopId }).catch(error => toast(error.message));
    });
  }

  // Sets one Settings-page check row (icon + status chip, and optionally its detail line) in a
  // single place, so every row — Steam client, Steamworks API, DataCenter Tycoon, Workshop
  // agreement — always ends up in a consistent, fully updated state. Previously only the first
  // two rows were ever touched here, which left the other two stuck showing "Not checked".
  function setCheckRow(prefix, ok, label, detail) {
    const icon = pageRoot.querySelector(`#${prefix}Icon`);
    const chip = pageRoot.querySelector(`#${prefix}Status`);
    const detailEl = pageRoot.querySelector(`#${prefix}Detail`);
    if (icon) { icon.textContent = ok ? "✓" : "!"; icon.className = ok ? "check-ok" : "check-warn"; }
    if (chip) { chip.textContent = label; chip.className = `check-status ${ok ? "success" : "warning"}`; }
    if (detailEl && detail != null) detailEl.textContent = detail;
  }

  // Renders every diagnostic row from one Steam status object, and nothing else: callers never
  // need to patch individual rows afterwards, which is what previously let rows drift out of sync.
  function updateSettingsDiagnostics(status) {
    const connected = status.status === "connected";
    const steamRunning = status.steamRunning ?? connected;
    const headerStatus = pageRoot.querySelector(".settings-ready span:last-child");
    const headerDot = pageRoot.querySelector(".settings-ready .status-dot");

    const gameFolder = status.gamePath || currentSettings.gameFolder;
    const gameVerified = !!status.gameInstalled;
    const agreementState = status.legalAgreementStatus || "unknown";

    const allOk = steamRunning && connected && gameVerified && agreementState === "accepted";
    if (headerStatus) headerStatus.textContent = t("diagnosticsReady");
    if (headerDot) headerDot.classList.toggle("offline", !allOk);

    setCheckRow("steamClient", steamRunning,
      steamRunning ? t("runtime023") : t("runtime024"),
      steamRunning ? t("steamClientFound") : t("runtime025"));

    setCheckRow("steamworks", connected,
      connected ? t("ready") : t("runtime026"),
      `AppID ${status.appId || 5458740} · ${status.message || status.status || "Unknown"}`);

    setCheckRow("game", gameVerified,
      gameVerified ? t("detected") : gameFolder ? t("runtime027") : t("runtime028"),
      gameVerified ? (gameFolder || t("detected"))
        : gameFolder || t("runtime029"));

    setCheckRow("agreement", agreementState === "accepted",
      agreementState === "accepted" ? t("agreementAccepted")
        : agreementState === "required" ? t("agreementRequired") : t("agreementUnverified"),
      agreementState === "accepted" ? t("runtime030")
        : agreementState === "required" ? t("runtime031")
        : connected ? t("agreementNotChecked") : t("runtime032"));
    const agreementAction = pageRoot.querySelector("#agreementAction");
    if (agreementAction) {
      agreementAction.textContent = t("acceptAgreement");
      agreementAction.classList.toggle("hidden", agreementState !== "required");
    }
  }

  async function refreshSettingsDiagnostics() {
    try {
      const status = await native("getSteamStatus");
      updateSettingsDiagnostics(status);
    } catch (error) {
      updateSettingsDiagnostics({ status: "unavailable", message: error.message, appId: 5458740, steamRunning: false });
    }
  }

  function setupAboutButtons() {
    const check = pageRoot.querySelector("#checkUpdateButton");
    const changelog = pageRoot.querySelector("#changelogButton");
    check.textContent = t("runtime033");
    changelog.textContent = t("runtime034");
    check.onclick = async () => {
      check.disabled = true;
      await checkForUpdate(true);
      check.disabled = false;
    };
    changelog.onclick = () => native("openPage", { page: "changelog" }).catch(error => toast(error.message));
  }

  function setupSettingsPage() {
    setupAboutButtons();
    pageRoot.querySelector("#agreementAction")?.addEventListener("click", async event => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        await native("showWorkshopEULA");
      } catch (error) {
        // Steam's native dialog may be unavailable on some platforms; open the official page.
        try { await native("openPage", { page: "agreement" }); }
        catch (fallbackError) { toast(fallbackError.message || error.message); }
      } finally {
        button.disabled = false;
      }
    });
    const langSelect = pageRoot.querySelector("#languageSelect");
    if (langSelect) {
      // loadTranslations() ran before this page ever existed in the DOM, so the select
      // never got its real options the first time: populate it now from the languages
      // we already fetched, instead of leaving only the static "System default" entry.
      updateLanguageOptions(availableLanguages);
      langSelect.addEventListener("change", async () => {
        currentSettings.language = langSelect.value;
        await loadTranslations(currentSettings.language);
        translatePage();
        setupAboutButtons();
        await saveSettings();
        refreshSettingsDiagnostics();
        // Workshop cards render their status/subscriber text directly (not through
        // data-i18n) at creation time, so a cached Home/My Mods page would otherwise
        // keep showing it in the previous language. Drop the cache (and its listener
        // setup flag) for both so they are rebuilt fresh, with current translations
        // and working listeners, next time they are opened.
        for (const page of ["home", "my-mods"]) {
          pageCache.delete(page);
          initializedPages.delete(page);
        }
      });
    }
    applyTheme(currentSettings.theme);
    pageRoot.querySelectorAll(".settings-nav-link").forEach(link => link.addEventListener("click", event => {
      event.preventDefault();
      pageRoot.querySelectorAll(".settings-nav-link").forEach(other => other.classList.toggle("active", other === link));
      pageRoot.querySelector(link.getAttribute("href"))?.scrollIntoView({ behavior: "smooth" });
    }));
    pageRoot.querySelectorAll("[data-theme-choice]").forEach(button => {
      button.addEventListener("click", async () => {
        applyTheme(button.dataset.themeChoice);
        await saveSettings();
      });
    });
    pageRoot.querySelector("#refreshChecks")?.addEventListener("click", async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      try {
        await refreshSettingsDiagnostics();
        toast(steamState?.message || t("steamUnavailable"));
      } catch (error) { toast(error.message); }
      button.disabled = false;
    });
    pageRoot.querySelector("#selectGame")?.addEventListener("click", async () => {
      try {
        const selected = await native("browseFolder");
        if (selected.cancelled) return;
        currentSettings.gameFolder = selected.path;
        await saveSettings();
        // A manual pick is not a Steam-verified install: re-render from the last known
        // Steam status so this row still reflects reality instead of forcing a false "success".
        updateSettingsDiagnostics(steamState || { status: "unavailable", appId: 5458740, steamRunning: false });
      } catch (error) { toast(error.message); }
    });
    refreshSettingsDiagnostics();
  }

  function setSelectedFolder(path) {
    selectedFolder = path;
    validatedMod = null;
    customPreview = "";
    const panel = pageRoot.querySelector("#selectedFolder");
    const name = pageRoot.querySelector("#folderName");
    const meta = pageRoot.querySelector("#folderMeta");
    if (panel) panel.classList.toggle("hidden", !path);
    if (name) name.textContent = path.split(/[\\/]/).filter(Boolean).pop() || path;
    if (meta) meta.textContent = path;
  }

  async function browseFolder() {
    try {
      const result = await native("browseFolder");
      if (result.cancelled) {
        if (result.error) toast(result.error);
        return;
      }
      setSelectedFolder(result.path);
      await validateSelectedFolder();
    } catch (error) { toast(error.message); }
  }

  function setMode(isUpdate) {
    const radio = pageRoot.querySelector(`input[name="publishMode"][value="${isUpdate ? "update" : "new"}"]`);
    if (radio) radio.checked = true;
    pageRoot.querySelector("#existingModPicker")?.classList.toggle("hidden", !isUpdate);
    pageRoot.querySelector("#newModeCard")?.classList.toggle("selected", !isUpdate);
    pageRoot.querySelector("#updateModeCard")?.classList.toggle("selected", isUpdate);
    const summary = pageRoot.querySelector("#modeSummary");
    if (summary) summary.textContent = isUpdate
      ? t("runtime035")
      : t("runtime036");
  }

  // Copies the item's current Workshop details into the form, so an update does not overwrite them.
  function fillFromItem(id) {
    pageRoot.querySelector("#selectedWorkshopId").textContent = id || "—";
    const item = publishedItems.find(entry => entry.workshopId === id);
    if (!item) return;
    pageRoot.querySelector("#modTitle").value = item.title || "";
    pageRoot.querySelector("#modDescription").value = item.description || "";
    const visibility = { Public: "Public", FriendsOnly: "Friends Only", Private: "Private", Unlisted: "Unlisted" }[
      String(item.visibility).replace("k_ERemoteStoragePublishedFileVisibility", "")];
    if (visibility) pageRoot.querySelector("#modVisibility").value = visibility;
    const tags = String(item.tags || "").split(",");
    const category = pageRoot.querySelector("#modCategory");
    const tag = [...category.options].find(option => tags.includes(option.value));
    if (tag) category.value = tag.value;
    updateTitleCount();
  }

  // A mod.json that already has a Workshop ID you own switches to update mode: no duplicate item.
  function selectExisting(workshopId) {
    const id = String(workshopId || "");
    if (!publishedItems.some(item => item.workshopId === id)) return;
    pageRoot.querySelector("#existingModSelect").value = id;
    setMode(true);
    fillFromItem(id);
  }

  async function validateSelectedFolder() {
    if (!selectedFolder) return;
    toast(t("folderScan"));
    try {
      const result = await native("validateModFolder", { folder: selectedFolder });
      if (!result.valid) {
        validatedMod = null;
        toast(result.error || t("folderError"));
        return;
      }
      validatedMod = result;
      const title = pageRoot.querySelector("#modTitle");
      const description = pageRoot.querySelector("#modDescription");
      if (title && !title.value) title.value = result.title || "";
      if (description && !description.value) description.value = result.description || "";
      const category = pageRoot.querySelector("#modCategory");
      if (category && result.category && [...category.options].some(option => option.value === result.category || option.textContent === result.category))
        category.value = result.category;
      updateTitleCount();
      selectExisting(result.workshopId);
      toast(`${t("folderValid")}: ${result.fileCount} files · ${(result.totalBytes / 1024 / 1024).toFixed(1)} MB`);
    } catch (error) { toast(error.message); }
  }

  function updateTitleCount() {
    const input = pageRoot.querySelector("#modTitle");
    const counter = pageRoot.querySelector("#titleCount");
    if (input && counter) counter.textContent = String(input.value.length);
  }

  function setupUploadPage() {
    setSelectedFolder("");
    publishedItems = [];
    pageRoot.querySelector("#publishButton").disabled = publishing;
    native("getPublishedMods").then(result => {
      const select = pageRoot.querySelector("#existingModSelect");
      if (!select) return;
      select.replaceChildren();
      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = t("selectPublishedPlaceholder");
      select.append(placeholder);
      (result.items || []).forEach(item => {
        const option = document.createElement("option");
        option.value = item.workshopId;
        option.textContent = `${item.title} (${item.workshopId})`;
        select.append(option);
      });
      publishedItems = result.items || [];
      selectExisting(validatedMod?.workshopId);
    }).catch(error => toast(error.message));
    const dropzone = pageRoot.querySelector("#dropzone");
    dropzone?.addEventListener("click", browseFolder);
    pageRoot.querySelector("#clearFolder")?.addEventListener("click", () => setSelectedFolder(""));
    pageRoot.querySelector("#modTitle")?.addEventListener("input", updateTitleCount);
    pageRoot.querySelector("#publishButton")?.addEventListener("click", async () => {
      const payload = {
        folder: selectedFolder,
        title: pageRoot.querySelector("#modTitle")?.value ?? "",
        description: pageRoot.querySelector("#modDescription")?.value ?? "",
        category: pageRoot.querySelector("#modCategory")?.value ?? "Content",
        visibility: pageRoot.querySelector("#modVisibility")?.value ?? "Public",
        changeNote: pageRoot.querySelector("#changeNote")?.value ?? "",
        mode: pageRoot.querySelector('input[name="publishMode"]:checked')?.value ?? "new",
        workshopId: pageRoot.querySelector("#existingModSelect")?.value ?? "",
        previewPath: customPreview || validatedMod?.previewPath || ""
      };
      if (!payload.folder) { toast(t("browseModFolder")); return; }
      if (!payload.title.trim()) { toast(t("titleLabel")); return; }
      if (payload.mode === "update" && !payload.workshopId) { toast(t("runtime037")); return; }
      if (publishing) return;
      publishing = true;
      const button = pageRoot.querySelector("#publishButton");
      button.disabled = true;
      toast(t("runtime038"));
      try {
        const result = await native("preparePublish", payload);
        if (result.success) {
          toast(`${result.message} · Workshop ID: ${result.workshopId}`);
          if (result.legalAgreementRequired)
            native("openPage", { page: "agreement" }).catch(error => toast(error.message));
          // The item now exists: the next click must update it, not create a second one.
          const select = pageRoot.querySelector("#existingModSelect");
          if (select) {
            if (!publishedItems.some(item => item.workshopId === result.workshopId)) {
              publishedItems.push({ workshopId: result.workshopId, title: payload.title, description: payload.description,
                visibility: payload.visibility.replace(" ", ""), tags: payload.category });
              select.append(new Option(`${payload.title} (${result.workshopId})`, result.workshopId));
            }
            select.value = result.workshopId;
            pageRoot.querySelector("#selectedWorkshopId").textContent = result.workshopId;
            setMode(true);
          }
        } else toast(result.error || t("publishUnavailable"));
      } catch (error) {
        toast(error.message);
        // The item may have been created before the failure: reload so it can be updated.
        if (currentPage === "upload-workshop") await validateSelectedFolder();
      } finally {
        publishing = false;
        button.disabled = false;
        const current = pageRoot.querySelector("#publishButton");
        if (current) current.disabled = false;
      }
    });
    pageRoot.querySelectorAll('input[name="publishMode"]').forEach(radio =>
      radio.addEventListener("change", () => setMode(radio.value === "update")));
    pageRoot.querySelector("#existingModSelect")?.addEventListener("change", event => fillFromItem(event.target.value));
    setMode(false);
    pageRoot.querySelector("#previewFile")?.addEventListener("change", async event => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (!selectedFolder) {
        event.target.value = "";
        toast(t("selectFolderFirst"));
        return;
      }
      if (file.size >= 1024 * 1024 || !/\.(png|jpe?g)$/i.test(file.name)) {
        event.target.value = "";
        toast(t("previewInvalid"));
        return;
      }
      try {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Could not read preview image."));
          reader.readAsDataURL(file);
        });
        const base64 = String(dataUrl).split(",")[1] || "";
        const fileName = /\.png$/i.test(file.name) ? "preview.png" : "preview.jpg";
        const saved = await native("savePreview", { folder: selectedFolder, fileName, base64 });
        if (!saved.success) throw new Error(saved.error || "Could not save preview.");
        const hint = pageRoot.querySelector(".preview-hint");
        if (hint) hint.textContent = file.name;
        customPreview = saved.path;
      } catch (error) { toast(error.message); }
    });
  }

  // Marks one loading-screen step as running, done or in a warning state, with a short detail
  // line under it. Paced with a small delay so real (and usually near-instant) steps are still
  // readable instead of flashing by.
  const STEP_PACE_MS = 220;
  function setLoadingStep(name, state, detailKey) {
    const step = document.querySelector(`#loadingSteps [data-step="${name}"]`);
    if (!step) return;
    step.classList.remove("active", "done", "warn");
    step.classList.add(state);
    const detail = step.querySelector(`#loading${name[0].toUpperCase()}${name.slice(1)}Detail`);
    if (detail && detailKey) { detail.dataset.i18n = detailKey; detail.textContent = t(detailKey); }
  }
  const wait = ms => new Promise(resolve => window.setTimeout(resolve, ms));

  async function initialize() {
    setLoadingStep("settings", "active");
    let settingsOk = false;
    try {
      const result = await native("getSettings");
      currentSettings = result.settings || currentSettings;
      appVersion = result.appVersion || "";
      nativeLanguage = result.systemLanguage || "";
      steamState = result.steam || steamState;
      settingsOk = true;
    } catch (error) {
      console.warn("Native settings could not be loaded:", error);
    }
    try { await loadTranslations(currentSettings.language); }
    catch (error) { console.warn("Translations could not be loaded:", error); }
    applyTheme(currentSettings.theme || "system");
    document.body.classList.toggle("sidebar-collapsed", !!currentSettings.sidebarCollapsed);
    translatePage();
    const versionLabel = document.getElementById("loadingVersion");
    if (versionLabel && appVersion) versionLabel.textContent = `DCTPublisher ${appVersion}`;
    setLoadingStep("settings", settingsOk ? "done" : "warn", settingsOk ? "loadingSettingsOk" : "loadingSettingsWarn");

    await wait(STEP_PACE_MS);
    setLoadingStep("steam", "active");
    const steamConnected = steamState?.status === "connected";
    setLoadingStep("steam", steamConnected ? "done" : "warn", steamConnected ? "loadingSteamOk" : "loadingSteamWarn");

    await wait(STEP_PACE_MS);
    setLoadingStep("game", "active");
    const gameFound = !!steamState?.gameInstalled;
    setLoadingStep("game", gameFound ? "done" : "warn", gameFound ? "loadingGameOk" : "loadingGameWarn");

    await wait(STEP_PACE_MS);
    setLoadingStep("interface", "active");
    navigate(location.hash.replace("#", "") || "home");
    checkForUpdate();
    setLoadingStep("interface", "done", "loadingInterfaceOk");

    await wait(STEP_PACE_MS);
    hideLoadingScreen();
  }

  // Shown from page load until native settings and the Steam/game checks above have run.
  function hideLoadingScreen() {
    const screen = document.getElementById("loadingScreen");
    if (!screen) return;
    screen.classList.add("hidden");
    screen.addEventListener("transitionend", () => screen.remove(), { once: true });
  }

  document.getElementById("licenseStore").addEventListener("click", () =>
    native("openPage", { page: "store" }).catch(error => toast(error.message)));
  // No browser shortcuts (reload, developer tools, print, view source) or context menu.
  window.addEventListener("contextmenu", event => event.preventDefault());
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (key === "f5" || key === "f12" || (event.ctrlKey && ["r", "p", "u", "s"].includes(key))
        || (event.ctrlKey && event.shiftKey && ["i", "j", "c"].includes(key)))
      event.preventDefault();
  }, true);

  document.addEventListener("click", event => {
    const retryButton = event.target.closest("#licenseRetry");
    if (retryButton) {
      event.preventDefault();
      if (retryButton.disabled) return;
      retryButton.disabled = true;
      toast(t("runtime006"));
      window.setTimeout(async () => {
        try {
          const status = await native("getSteamStatus");
          if (status.status === "connected") {
            navigate(currentPage);
          } else {
            toast(status.message || t("runtime003"));
          }
        } catch (error) {
          toast(error.message);
        } finally {
          retryButton.disabled = false;
        }
      }, 0);
      return;
    }

    const pageLink = event.target.closest("[data-page], [data-navigate]");
    if (pageLink) {
      event.preventDefault();
      navigate(pageLink.dataset.page || pageLink.dataset.navigate);
      return;
    }
    const action = event.target.closest("[data-action]");
    if (action?.dataset.action === "steam-status") {
      native("getSteamStatus").then(result => {
        toast(result.message || t("steamUnavailable"));
        if (result.status === "connected" && currentPage === "home") loadWorkshopItems("subscriptions", true);
        if (result.status === "connected" && currentPage === "my-mods") loadWorkshopItems("published", true);
      }).catch(error => toast(error.message));
    }
  });

  document.getElementById("themeToggle")?.addEventListener("click", async () => {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
    await saveSettings();
  });
  document.getElementById("sidebarToggle")?.addEventListener("click", async () => {
    document.body.classList.toggle("sidebar-collapsed");
    currentSettings.sidebarCollapsed = document.body.classList.contains("sidebar-collapsed");
    await saveSettings();
  });
  document.getElementById("mobileMenu")?.addEventListener("click", () => document.getElementById("sidebar")?.classList.toggle("mobile-open"));

  // A file dropped on the window would otherwise replace the application with that file.
  ["dragover", "drop"].forEach(type => window.addEventListener(type, event => event.preventDefault()));
  window.matchMedia?.("(prefers-color-scheme: light)").addEventListener?.("change", () => applyTheme(currentSettings.theme));
  window.addEventListener("focus", () => {
    if (currentPage === "settings") refreshSettingsDiagnostics();
  });

  initialize();
})();
