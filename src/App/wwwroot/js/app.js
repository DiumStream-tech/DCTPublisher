(() => {
  const dictionaries = {"en": {"workspace": "WORKSPACE", "home": "Home", "my-mods": "My Mods", "upload-workshop": "Upload Workshop", "settings": "Settings", "steamConnected": "Steam connection", "demoConnected": "Steam · connected", "steamAccount": "Steam account", "steamOnline": "Steam online", "yourWorkshop": "YOUR WORKSHOP", "homeTitle": "Subscriptions", "homeSubtitle": "Workshop items you follow on Steam.", "refresh": "Refresh", "subscribedItems": "Subscribed items", "recentlyUpdated": "Recently updated", "subscriptionStatus": "Subscription status", "subscriptions": "Subscriptions", "subscriptionsHint": "Mods you are subscribed to on Steam Workshop.", "searchSubscriptions": "Search subscriptions…", "creatorStudio": "CREATOR STUDIO", "myModsTitle": "My Workshop mods", "myModsSubtitle": "Manage the mods you have published to Steam Workshop.", "uploadMod": "Upload a mod", "publishedMods": "Published mods", "totalSubscribers": "Total subscribers", "lastPublished": "Last published", "yourPublishedMods": "Your published mods", "publishedOnly": "Only Workshop items owned by your Steam account appear here.", "searchMyMods": "Search your mods…", "publishing": "PUBLISHING", "uploadTitle": "Upload to Workshop", "uploadSubtitle": "Publish a new mod or send an update to an existing Workshop item.", "modFiles": "Mod files", "modFilesHint": "Choose the mod folder containing mod.json.", "dropFolder": "Choose your mod folder", "orBrowse": "or browse files from your computer", "folderRequirement": "A mod folder with mod.json · Maximum size 2 GB", "workshopDetails": "Workshop details", "workshopDetailsHint": "This information appears on your Workshop page.", "titleLabel": "Title *", "descriptionLabel": "Description", "categoryLabel": "Category", "visibilityLabel": "Visibility", "previewLabel": "Preview image", "uploadOptions": "Upload options", "uploadOptionsHint": "Choose how this Workshop item should be handled.", "createNewItem": "Create a new Workshop item", "createNewHint": "Do not update the Workshop ID saved in mod.json.", "changeNote": "Change note", "steamSecure": "Steam handles authentication securely.", "publishWorkshop": "Publish to Workshop", "beforeUpload": "Before you upload", "tipOne": "Make sure mod.json contains a valid mod ID and version.", "tipTwo": "Use preview.png or preview.jpg for your thumbnail.", "tipThree": "Remove temporary or system files.", "tipFour": "First upload creates a Workshop item; later uploads update it.", "uploadLimits": "Upload limits", "preferences": "PREFERENCES", "settingsTitle": "Settings", "settingsSubtitle": "Application preferences and system diagnostics.", "systemTitle": "System", "systemHint": "Steam and DataCenter Tycoon environment checks.", "diagnosticsReady": "Diagnostics ready", "demoEnvironment": "Live Steamworks status", "runChecks": "Run checks again", "selectGameFolder": "Select game folder", "steamClient": "Steam client", "steamClientFound": "Steam desktop client detected.", "detected": "Detected", "steamworksApi": "Steamworks API", "ready": "Ready", "gameInstalled": "DataCenter Tycoon installed", "workshopAgreement": "Workshop agreement", "agreementHint": "Accept the Steam Workshop Legal Agreement before publishing.", "actionNeeded": "Action needed", "appearanceLanguage": "Appearance & language", "appearanceHint": "Choose how DCTPublisher looks and which language it uses.", "theme": "Theme", "themeHint": "Choose your preferred appearance.", "dark": "Dark", "light": "Light", "system": "System", "language": "Language", "languageHint": "System language is selected automatically when supported.", "systemDefault": "System default", "languageInfo": "Unsupported system languages fall back to English. Manual selection is saved.", "aboutDescription": "A community tool for managing and publishing DataCenter Tycoon mods.", "developer": "Developer", "platform": "Platform", "license": "License", "publishingMode": "Publishing mode", "publishingModeHint": "Choose whether to create a new Workshop item or update one you already own.", "newUpload": "New upload", "newUploadHint": "Create a new item on Steam Workshop.", "updateExisting": "Update existing mod", "updateExistingHint": "Upload changes to one of your published items.", "selectPublishedMod": "Select a published mod", "workshopItemId": "Workshop Item ID", "ownedItem": "Your published item", "updatePickerHelp": "Only items published by your connected Steam account should be selectable here.", "newModeSummary": "A new Workshop item will be created. Its ID will be saved to mod.json after a successful upload.", "aboutSection": "About", "aboutHint": "Application information and credits.", "published": "Published", "byYou": "By you", "noPublishedModsMatch": "No published mods match your search.", "myModsPrototypeHint": "Your published Steam Workshop items appear here when Steam is connected.", "steamConnection": "Steam connection", "steamNotConfigured": "Not configured", "steamRequiredTitle": "Connect to Steam to see your subscriptions", "steamRequiredText": "DCTPublisher will display only Workshop items subscribed to by your Steam account. No sample items are shown.", "checkSteam": "Check Steam connection", "noPublishedItemsTitle": "No published Workshop items loaded", "noPublishedItemsText": "Your published items will appear here when your Steam account is connected.", "browseFolder": "Browse folder", "folderValidated": "Mod folder validated", "folderInvalid": "Mod folder is invalid", "steamUnavailable": "Steam connection is unavailable.", "validationOnly": "Publishing uses your connected Steam account and requires Workshop permissions for DataCenter Tycoon.", "themeSystem": "System", "save": "Save", "languageAuto": "Automatic", "settingsSaved": "Settings saved.", "folderSelected": "Folder selected", "publishUnavailable": "Steam publishing is unavailable. Check your Steam connection and app permissions.", "diagnosticsPending": "Checks not run", "realChecksOnly": "Only verified results are displayed", "steamNotChecked": "Steam client connection status is shown here.", "notChecked": "Not checked", "notConfigured": "Not configured", "gameNotChecked": "Installation not checked.", "agreementNotChecked": "Steam will report during publishing if the Workshop legal agreement needs acceptance.", "browseModFolder": "Browse mod folder", "selectedFolder": "Selected folder", "folderScan": "Scanning mod folder…", "folderValid": "Folder is valid", "folderError": "Folder validation failed", "steamIntegrationPending": "Steamworks integration pending", "loading": "Loading…", "loadingSettings": "Application settings", "loadingSteam": "Steam connection", "loadingGame": "DataCenter Tycoon", "loadingInterface": "Interface", "loadingPending": "Pending…", "loadingSettingsOk": "Settings loaded.", "loadingSettingsWarn": "Using default settings.", "loadingSteamOk": "Connected.", "loadingSteamWarn": "Not connected.", "loadingGameOk": "Installation detected.", "loadingGameWarn": "Not detected.", "loadingInterfaceOk": "Interface ready.", "openWorkshopPage": "Open Workshop page"}, "fr": {"workspace": "ESPACE DE TRAVAIL", "home": "Accueil", "my-mods": "Mes mods", "upload-workshop": "Publier sur Workshop", "settings": "Paramètres", "steamConnected": "Connexion Steam", "demoConnected": "Steam · connecté", "steamAccount": "Compte Steam", "steamOnline": "Steam en ligne", "yourWorkshop": "VOTRE WORKSHOP", "homeTitle": "Abonnements", "homeSubtitle": "Les contenus du Workshop auxquels tu es abonné sur Steam.", "refresh": "Actualiser", "subscribedItems": "Mods abonnés", "recentlyUpdated": "Récemment mis à jour", "subscriptionStatus": "État des abonnements", "subscriptions": "Abonnements", "subscriptionsHint": "Mods auxquels vous êtes abonné sur Steam Workshop.", "searchSubscriptions": "Rechercher dans les abonnements…", "creatorStudio": "ESPACE CRÉATEUR", "myModsTitle": "Mes mods Workshop", "myModsSubtitle": "Gérez les mods que vous avez publiés sur Steam Workshop.", "uploadMod": "Publier un mod", "publishedMods": "Mods publiés", "totalSubscribers": "Abonnés au total", "lastPublished": "Dernière publication", "yourPublishedMods": "Vos mods publiés", "publishedOnly": "Seuls les éléments Workshop appartenant à votre compte apparaissent ici.", "searchMyMods": "Rechercher dans tes mods…", "publishing": "PUBLICATION", "uploadTitle": "Publier sur Workshop", "uploadSubtitle": "Publiez un nouveau mod ou envoyez une mise à jour d'un élément Workshop.", "modFiles": "Fichiers du mod", "modFilesHint": "Sélectionnez le dossier contenant mod.json.", "dropFolder": "Sélectionnez le dossier de votre mod", "orBrowse": "ou parcourez les fichiers de votre ordinateur", "folderRequirement": "Dossier contenant mod.json · Taille maximale 2 Go", "workshopDetails": "Informations Workshop", "workshopDetailsHint": "Ces informations seront affichées sur votre page Workshop.", "titleLabel": "Titre *", "descriptionLabel": "Description", "categoryLabel": "Catégorie", "visibilityLabel": "Visibilité", "previewLabel": "Image d'aperçu", "uploadOptions": "Options de publication", "uploadOptionsHint": "Choisissez comment traiter cet élément Workshop.", "createNewItem": "Créer un nouvel élément Workshop", "createNewHint": "Ne pas mettre à jour l'identifiant enregistré dans mod.json.", "changeNote": "Notes de mise à jour", "steamSecure": "L'authentification est gérée de manière sécurisée par Steam.", "publishWorkshop": "Publier sur Workshop", "beforeUpload": "Avant de publier", "tipOne": "Vérifiez que mod.json contient un identifiant et une version valides.", "tipTwo": "Utilisez preview.png ou preview.jpg comme miniature.", "tipThree": "Supprimez les fichiers temporaires ou système.", "tipFour": "La première publication crée un élément Workshop ; les suivantes le mettent à jour.", "uploadLimits": "Limites de publication", "preferences": "PRÉFÉRENCES", "settingsTitle": "Paramètres", "settingsSubtitle": "Préférences de l'application et diagnostics système.", "systemTitle": "Système", "systemHint": "Vérifications de Steam et de DataCenter Tycoon.", "diagnosticsReady": "Diagnostics prêts", "demoEnvironment": "État Steamworks réel", "runChecks": "Relancer les vérifications", "selectGameFolder": "Choisir le dossier du jeu", "steamClient": "Client Steam", "steamClientFound": "Client Steam détecté.", "detected": "Détecté", "steamworksApi": "API Steamworks", "ready": "Prêt", "gameInstalled": "DataCenter Tycoon installé", "workshopAgreement": "Accord Workshop", "agreementHint": "Acceptez le contrat légal Steam Workshop avant de publier.", "actionNeeded": "Action requise", "appearanceLanguage": "Apparence et langue", "appearanceHint": "Choisissez l'apparence et la langue de DCTPublisher.", "theme": "Thème", "themeHint": "Choisissez votre apparence préférée.", "dark": "Sombre", "light": "Clair", "system": "Système", "language": "Langue", "languageHint": "La langue système est sélectionnée automatiquement si elle est prise en charge.", "systemDefault": "Langue du système", "languageInfo": "Les langues système non prises en charge utilisent l'anglais. Votre choix manuel est enregistré.", "aboutDescription": "Un outil communautaire pour gérer et publier des mods DataCenter Tycoon.", "developer": "Développeur", "platform": "Plateforme", "license": "Licence", "publishingMode": "Mode de publication", "publishingModeHint": "Choisissez entre créer un nouvel élément Workshop ou mettre à jour un mod existant.", "newUpload": "Nouvelle publication", "newUploadHint": "Créer un nouvel élément sur Steam Workshop.", "updateExisting": "Mettre à jour un mod existant", "updateExistingHint": "Envoyer les modifications d'un élément que vous avez déjà publié.", "selectPublishedMod": "Sélectionner un mod publié", "workshopItemId": "Identifiant Workshop", "ownedItem": "Votre élément publié", "updatePickerHelp": "Seuls les éléments publiés par votre compte Steam connecté doivent être sélectionnables ici.", "newModeSummary": "Un nouvel élément Workshop sera créé. Son identifiant sera enregistré dans mod.json après la publication.", "aboutSection": "À propos", "aboutHint": "Informations sur l’application et crédits.", "published": "Publié", "byYou": "Par vous", "noPublishedModsMatch": "Aucun mod publié ne correspond à votre recherche.", "myModsPrototypeHint": "Vos publications Steam Workshop apparaissent ici lorsque Steam est connecté.", "steamConnection": "Connexion Steam", "steamNotConfigured": "Non configuré", "steamRequiredTitle": "Connecte Steam pour afficher tes abonnements", "steamRequiredText": "DCTPublisher affichera uniquement les éléments Workshop auxquels ton compte Steam est abonné. Aucun faux élément n'est affiché.", "checkSteam": "Vérifier Steam", "noPublishedItemsTitle": "Aucun mod publié chargé", "noPublishedItemsText": "Tes publications apparaîtront ici lorsque ton compte Steam sera connecté.", "browseFolder": "Parcourir les dossiers", "folderValidated": "Dossier du mod validé", "folderInvalid": "Le dossier du mod est invalide", "steamUnavailable": "La connexion Steam est indisponible.", "validationOnly": "La publication utilise votre compte Steam connecté et nécessite les autorisations Workshop pour DataCenter Tycoon.", "themeSystem": "Système", "save": "Enregistrer", "languageAuto": "Automatique", "settingsSaved": "Paramètres enregistrés.", "folderSelected": "Dossier sélectionné", "publishUnavailable": "La publication Steam est indisponible. Vérifiez votre connexion Steam et les autorisations de l'application.", "diagnosticsPending": "Vérifications non effectuées", "realChecksOnly": "Seuls les résultats réellement vérifiés sont affichés", "steamNotChecked": "L'état de connexion au client Steam est affiché ici.", "notChecked": "Non vérifié", "notConfigured": "Non configuré", "gameNotChecked": "Installation non vérifiée.", "agreementNotChecked": "Steam indiquera pendant la publication si le contrat Workshop doit être accepté.", "browseModFolder": "Parcourir le dossier du mod", "selectedFolder": "Dossier sélectionné", "folderScan": "Analyse du dossier…", "folderValid": "Dossier valide", "folderError": "Échec de la validation du dossier", "steamIntegrationPending": "Intégration Steamworks en attente", "loading": "Chargement…", "loadingSettings": "Paramètres de l'application", "loadingSteam": "Connexion Steam", "loadingGame": "DataCenter Tycoon", "loadingInterface": "Interface", "loadingPending": "En attente…", "loadingSettingsOk": "Paramètres chargés.", "loadingSettingsWarn": "Paramètres par défaut utilisés.", "loadingSteamOk": "Connecté.", "loadingSteamWarn": "Non connecté.", "loadingGameOk": "Installation détectée.", "loadingGameWarn": "Non détectée.", "loadingInterfaceOk": "Interface prête.", "openWorkshopPage": "Ouvrir la page Workshop"}};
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
  const L = (en, fr) => currentLanguage === "fr" ? fr : en;

  // The language reported by the system, or English when the application does not have it.
  const systemLanguage = () => {
    const code = (nativeLanguage || navigator.language || "en").slice(0, 2).toLowerCase();
    return dictionaries[code] ? code : "en";
  };
  const actualTheme = theme => theme === "system"
    ? (window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark")
    : theme;

  function t(key) {
    return dictionaries[currentLanguage]?.[key] ?? dictionaries.en[key] ?? key;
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
    const fr = currentLanguage === "fr";
    const offline = fr ? "Non connecté" : "Not connected";
    const online = fr ? "Connecté" : "Connected";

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
    document.getElementById("licenseTitle").textContent = L("No license for the game", "Vous n'avez pas la licence du jeu");
    document.getElementById("licenseText").textContent = (status === "no_license"
      ? L("This Steam account does not own DataCenter Tycoon.", "Ce compte Steam ne possède pas DataCenter Tycoon.")
      : L("Steam could not confirm that this account owns DataCenter Tycoon.", "Steam n'a pas pu confirmer que ce compte possède DataCenter Tycoon."))
      + " " + L("Cracked copies are forbidden. Downloading and publishing are blocked.", "L'utilisation d'une version crackée est interdite. Le téléchargement et la publication sont bloqués.");
    document.getElementById("licenseStore").textContent = L("See the game on Steam", "Voir le jeu sur Steam");
    document.getElementById("licenseRetry").textContent = L("Check again", "Vérifier à nouveau");
  }

  async function checkForUpdate(manual = false) {
    try {
      const update = await native("checkUpdate", manual ? { force: true } : {});
      if (manual) {
        toast(update.error ? L("Update check failed: ", "Vérification impossible : ") + update.error
          : update.available ? L(`Version ${update.latest} is available.`, `La version ${update.latest} est disponible.`)
          : L("DCTPublisher is up to date.", "DCTPublisher est à jour."));
      }
      if (!update.available) return;
      const banner = document.getElementById("updateBanner");
      banner.querySelector("span").textContent = L(`Version ${update.latest} is available.`, `La version ${update.latest} est disponible.`);
      const button = banner.querySelector("button");
      button.textContent = update.canInstall ? L("Update and restart", "Mettre à jour et redémarrer") : L("Open download page", "Ouvrir la page de téléchargement");
      button.onclick = async () => {
        if (publishing) { toast(L("Wait for the upload to finish.", "Attends la fin de la publication.")); return; }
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

  function navigate(page) {
    if (!["home", "my-mods", "upload-workshop", "settings"].includes(page)) page = "home";
    currentPage = page;
    const template = document.getElementById(`tpl-${page}`);
    pageRoot.replaceChildren(template.content.cloneNode(true));
    document.querySelectorAll("[data-page]").forEach(link => {
      link.classList.toggle("active", link.dataset.page === page);
    });
    document.getElementById("sidebar")?.classList.remove("mobile-open");
    translatePage();
    if (page === "upload-workshop") setupUploadPage();
    if (page === "settings") setupSettingsPage();
    if (page === "home" || page === "my-mods") {
      setupSearch();
      loadWorkshopItems(page === "home" ? "subscriptions" : "published")
        .catch(error => toast(error.message));
    }
    location.hash = page;
  }

  function renderWorkshopItems(items, gridId, emptyId) {
    const grid = pageRoot.querySelector(`#${gridId}`);
    const empty = pageRoot.querySelector(`#${emptyId}`);
    if (!grid || !empty) return;
    grid.replaceChildren();
    const list = Array.isArray(items) ? items : [];
    list.forEach(item => {
      const card = document.createElement("article");
      card.className = "workshop-addon-card";
      card.dataset.search = `${item.title || ""} ${item.description || ""}`.toLowerCase();

      const stats = document.createElement("div");
      stats.className = "workshop-addon-stats";
      const state = document.createElement("span");
      state.className = "workshop-addon-state";
      const dot = document.createElement("i");
      dot.className = "workshop-addon-dot";
      state.append(dot, document.createTextNode(gridId === "homeGrid" ? L("Subscribed", "Abonné") : L("Published", "Publié")));
      const itemId = document.createElement("span");
      itemId.className = "workshop-addon-category";
      itemId.textContent = `ID ${item.workshopId || "—"}`;
      stats.append(state, itemId);

      const preview = document.createElement("div");
      preview.className = "workshop-addon-preview";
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
        openButton.innerHTML = '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M10 14 20 4M19 13v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/></svg>';
        openButton.addEventListener("click", event => {
          event.stopPropagation();
          native("openPage", { page: "workshop", id: item.workshopId }).catch(error => toast(error.message));
        });
        preview.append(openButton);
      }

      const title = document.createElement("h2");
      title.textContent = item.title || `Workshop item ${item.workshopId}`;
      const description = document.createElement("p");
      description.className = "workshop-addon-author";
      description.textContent = item.description || "";
      card.append(stats, preview, title, description);
      grid.append(card);
    });
    const count = pageRoot.querySelector(".home-count");
    if (count) count.textContent = String(list.length);
    if (list.length === 0 && steamState?.status === "connected") {
      const home = gridId === "homeGrid";
      empty.querySelector("h3").textContent = home
        ? L("No subscriptions yet", "Aucun abonnement") : L("No published mods yet", "Aucun mod publié");
      empty.querySelector("p").textContent = home
        ? L("Subscribe to mods in the Steam Workshop, then refresh.", "Abonne-toi à des mods sur le Workshop Steam, puis actualise.")
        : L("Your published mods will appear here.", "Tes mods publiés apparaîtront ici.");
    }
    empty.classList.toggle("hidden", list.length > 0);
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

  function setupSearch() {
    const input = pageRoot.querySelector('input[type="search"]');
    if (!input) return;
    input.addEventListener("input", () => {
      const grid = pageRoot.querySelector(".workshop-addon-grid");
      const cards = grid?.querySelectorAll(".workshop-addon-card") ?? [];
      let visible = 0;
      cards.forEach(card => {
        const match = card.dataset.search?.includes(input.value.toLowerCase()) ?? true;
        card.classList.toggle("hidden", !match);
        if (match) visible++;
      });
      const empty = pageRoot.querySelector("#homeEmpty, #myModsEmpty");
      if (empty && cards.length > 0) empty.classList.toggle("hidden", visible !== 0);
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

    const allOk = steamRunning && connected && gameVerified && agreementState !== "required";
    if (headerStatus) headerStatus.textContent = t("diagnosticsReady");
    if (headerDot) headerDot.classList.toggle("offline", !allOk);

    setCheckRow("steamClient", steamRunning,
      steamRunning ? L("Running", "En cours") : L("Not running", "Non lancé"),
      steamRunning ? t("steamClientFound") : L("Steam client not detected. Launch Steam and sign in.", "Client Steam introuvable. Lance Steam et connecte-toi."));

    setCheckRow("steamworks", connected,
      connected ? t("ready") : L("Unavailable", "Indisponible"),
      `AppID ${status.appId || 5458740} · ${status.message || status.status || "Unknown"}`);

    setCheckRow("game", gameVerified,
      gameVerified ? t("detected") : gameFolder ? L("Folder selected", "Dossier choisi") : L("Not detected", "Non détecté"),
      gameVerified ? (gameFolder || t("detected"))
        : gameFolder || L("Installation not found. Select the game folder manually below.", "Installation introuvable. Choisis le dossier du jeu ci-dessous."));

    setCheckRow("agreement", agreementState === "accepted",
      agreementState === "accepted" ? L("Accepted", "Accepté")
        : agreementState === "required" ? t("actionNeeded") : t("notChecked"),
      agreementState === "accepted" ? L("Workshop legal agreement accepted.", "Accord légal du Workshop accepté.")
        : agreementState === "required" ? L("Accept the Workshop legal agreement to make your item visible.", "Accepte l'accord légal du Workshop pour rendre ton élément visible.")
        : connected ? t("agreementNotChecked") : L("Connect to Steam to publish.", "Connecte-toi à Steam pour publier."));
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
    check.textContent = L("Check for updates", "Vérifier les mises à jour");
    changelog.textContent = L("What's new", "Voir les nouveautés");
    check.onclick = async () => {
      check.disabled = true;
      await checkForUpdate(true);
      check.disabled = false;
    };
    changelog.onclick = () => native("openPage", { page: "changelog" }).catch(error => toast(error.message));
  }

  function setupSettingsPage() {
    setupAboutButtons();
    const langSelect = pageRoot.querySelector("#languageSelect");
    if (langSelect) {
      langSelect.value = currentSettings.language;
      langSelect.addEventListener("change", async () => {
        currentSettings.language = langSelect.value;
        currentLanguage = langSelect.value === "auto" ? systemLanguage() : langSelect.value;
        translatePage();
        setupAboutButtons();
        await saveSettings();
        refreshSettingsDiagnostics();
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
      ? L("The selected Workshop item will be updated.", "L'élément Workshop sélectionné sera mis à jour.")
      : L("A new Workshop item will be created.", "Un nouvel élément Workshop sera créé.");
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
      placeholder.textContent = currentLanguage === "fr" ? "Sélectionner un mod publié…" : "Select a published mod…";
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
      if (payload.mode === "update" && !payload.workshopId) { toast(L("Select a published mod.", "Sélectionne un mod publié.")); return; }
      if (publishing) return;
      publishing = true;
      const button = pageRoot.querySelector("#publishButton");
      button.disabled = true;
      toast(L("Uploading… keep the application open.", "Envoi en cours… laisse l'application ouverte."));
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
        toast(currentLanguage === "fr" ? "Sélectionne d'abord le dossier du mod." : "Select the mod folder first.");
        return;
      }
      if (file.size >= 1024 * 1024 || !/\.(png|jpe?g)$/i.test(file.name)) {
        event.target.value = "";
        toast(currentLanguage === "fr" ? "L'image doit être au format PNG/JPG et faire moins de 1 Mo." : "Preview must be PNG/JPG and smaller than 1 MB.");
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
    currentLanguage = currentSettings.language === "auto" ? systemLanguage() : currentSettings.language;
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
  document.getElementById("licenseRetry").addEventListener("click", async () => {
    try {
      const status = await native("getSteamStatus");
      if (status.status === "connected") navigate(currentPage);
    } catch (error) { toast(error.message); }
  });
  // No browser shortcuts (reload, developer tools, print, view source) or context menu.
  window.addEventListener("contextmenu", event => event.preventDefault());
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (key === "f5" || key === "f12" || (event.ctrlKey && ["r", "p", "u", "s"].includes(key))
        || (event.ctrlKey && event.shiftKey && ["i", "j", "c"].includes(key)))
      event.preventDefault();
  }, true);

  document.addEventListener("click", event => {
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

  initialize();
})();
