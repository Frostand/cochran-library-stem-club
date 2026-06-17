const STORAGE_KEY = "community-stem-club-site-v2";

const CLUB_CONFIG = window.CLUB_CONFIG || {
  googleClientId: "",
  adminEmails: ["andrewlieu16@gmail.com"],
};

const defaultState = {
  settings: {
    clubName: "Cochran Library STEM Club",
    heroLead:
      "A free, student-run STEM program for middle schoolers and the local community. We host hands-on coding, engineering, science, and math sessions at Cochran Public Library.",
    mission:
      "Provide free, hands-on STEM learning opportunities for middle school students and the local community. We started this club because we wanted something useful, welcoming, and genuinely fun for summer.",
    whoWeAre:
      "We are a group of students who saw a gap in STEM activities for young people in our community and decided to build one ourselves. The club is volunteer-run, open to curious learners, and free to attend.",
    safetyText:
      "The site is designed around safe defaults: sanitized content rendering, generic error messages, Google account sign-in for attendees, and a clearly separated master admin account for content changes.",
    requestText:
      "A meeting room or open space that can accommodate 15-30 people, access to the space once per week for about 2 hours, electrical outlets for laptops, use of library computers if available, and permission to post a flyer in the library.",
    bringText:
      "All supplies and materials for each session, volunteer instructors who plan and run every lesson, a full 8-week curriculum, and a commitment to leave the space clean and ready for the next group.",
    libraryName: "Cochran Public Library",
    libraryAddress: "174 Burke St, Stockbridge, GA 30281",
    nextEventTitle: "Intro to Scratch — Build a game",
    nextEventMeta: "Week 1 of the summer session. Registration is open for Google account holders.",
  },
  events: [
    {
      id: "event-1",
      title: "Intro to Scratch — Build a game",
      topic: "Coding",
      date: "2026-06-20",
      time: "10:00 AM - 11:30 AM",
      location: "Cochran Public Library",
      capacity: 25,
      description: "Learn the basics of block coding by creating your first playable game.",
      image: "",
    },
    {
      id: "event-2",
      title: "Bridge Building Challenge",
      topic: "Engineering",
      date: "2026-06-27",
      time: "10:00 AM - 11:30 AM",
      location: "Cochran Public Library",
      capacity: 20,
      description: "Design a bridge, test it, improve it, and talk about why some structures hold more weight.",
      image: "",
    },
    {
      id: "event-3",
      title: "DIY Chemistry Lab",
      topic: "Science",
      date: "2026-07-04",
      time: "10:00 AM - 11:30 AM",
      location: "Cochran Public Library",
      capacity: 20,
      description: "Explore safe, hands-on chemistry activities that show how reactions work.",
      image: "",
    },
    {
      id: "event-4",
      title: "Rube Goldberg Machines",
      topic: "Engineering",
      date: "2026-07-11",
      time: "10:00 AM - 11:30 AM",
      location: "Cochran Public Library",
      capacity: 20,
      description: "Build a chain reaction machine that turns simple actions into a creative sequence.",
      image: "",
    },
    {
      id: "event-5",
      title: "Electronics & Circuits",
      topic: "Science",
      date: "2026-07-18",
      time: "10:00 AM - 11:30 AM",
      location: "Cochran Public Library",
      capacity: 18,
      description: "Wire simple circuits, test conductivity, and make small lights come alive.",
      image: "",
    },
    {
      id: "event-6",
      title: "Data Science with Real Data",
      topic: "Math & Logic",
      date: "2026-07-25",
      time: "10:00 AM - 11:30 AM",
      location: "Cochran Public Library",
      capacity: 18,
      description: "Use real community-style data to make charts, compare patterns, and explain findings.",
      image: "",
    },
    {
      id: "event-7",
      title: "Build a Website",
      topic: "Coding",
      date: "2026-08-01",
      time: "10:00 AM - 11:30 AM",
      location: "Cochran Public Library",
      capacity: 18,
      description: "Create a simple web page with HTML and CSS and make it responsive on mobile.",
      image: "",
    },
    {
      id: "event-8",
      title: "Community Project Showcase",
      topic: "Engineering",
      date: "2026-08-08",
      time: "10:00 AM - 11:30 AM",
      location: "Cochran Public Library",
      capacity: 30,
      description: "Share the work from the summer with families, friends, and the library community.",
      image: "",
    },
  ],
  gallery: [
    {
      id: "gallery-1",
      caption: "Temporary collaboration scene",
      alt: "Students collaborating at a table with laptops and notebooks",
      image: "",
    },
    {
      id: "gallery-2",
      caption: "Temporary engineering scene",
      alt: "A student testing a bridge prototype with weights",
      image: "",
    },
    {
      id: "gallery-3",
      caption: "Temporary science scene",
      alt: "Students looking at a safe hands-on chemistry demo",
      image: "",
    },
    {
      id: "gallery-4",
      caption: "Temporary coding scene",
      alt: "A teen helping a small group learn block coding",
      image: "",
    },
  ],
  registrationCounts: {},
  registrations: [],
  volunteerRequests: [],
};

const appState = structuredClone(defaultState);
const authState = { profile: null, isAdmin: false };
const dataSource = createDataSource();
const uiState = {
  modalOpen: false,
  editing: null,
  registeringEventId: null,
  activeTab: "overview",
  joinTab: "students",
};

const selectors = {};

document.addEventListener("DOMContentLoaded", initialize);

async function initialize() {
  cacheSelectors();
  bindEvents();
  await dataSource.init();
  await hydrateState();
  render();
  setupGoogleAuth();
}

function cacheSelectors() {
  [
    "heroLead",
    "libraryName",
    "libraryAddress",
    "nextEventTitle",
    "nextEventMeta",
    "missionText",
    "whoWeAreText",
    "safetyText",
    "requestText",
    "bringText",
    "sessionTimeline",
    "eventGrid",
    "galleryGrid",
    "eventCountTitle",
    "eventCountCopy",
    "adminPanel",
    "adminStatusTitle",
    "adminStatusCopy",
    "googleSignInBtn",
    "modal",
    "modalDialog",
  ].forEach((id) => {
    selectors[id] = document.getElementById(id);
  });
}

function bindEvents() {
  selectors.googleSignInBtn?.addEventListener("click", startGoogleSignIn);
  document.addEventListener("click", handleDocumentClick);
  document.addEventListener("submit", handleDocumentSubmit);
}

function handleDocumentClick(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  if (target.matches("[data-close='true']") || target.matches("[data-action='close-modal']")) {
    closeModal();
    return;
  }

  if (target.matches("[data-tab]")) {
    uiState.activeTab = target.dataset.tab || "overview";
    renderTabs();
    return;
  }

  if (target.matches("[data-subtab]")) {
    uiState.joinTab = target.dataset.subtab || "students";
    renderTabs();
    return;
  }

  if (target.matches("[data-action='register']")) {
    openRegistrationModal(target.dataset.eventId || "");
    return;
  }

  if (target.matches("[data-action='open-volunteer-modal']")) {
    openVolunteerModal();
    return;
  }

  if (target.matches("[data-action='admin-login']")) {
    beginAdminLogin();
    return;
  }

  if (target.matches("[data-action='admin-logout']")) {
    authState.profile = null;
    authState.isAdmin = false;
    if (dataSource.enabled) void dataSource.signOut();
    render();
    return;
  }

  if (target.matches("[data-action='edit-item']")) {
    openEditModal(target.dataset.type || "", target.dataset.id || "");
    return;
  }

  if (target.matches("[data-action='delete-item']")) {
    deleteItem(target.dataset.type || "", target.dataset.id || "");
    return;
  }

  if (target.matches("[data-action='add-item']")) {
    openCreateModal(target.dataset.type || "");
    return;
  }

  if (target.matches("[data-action='save-settings']")) {
    saveSettingsFromForm();
  }
}

function handleDocumentSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;

  if (form.matches("#registrationForm")) {
    event.preventDefault();
    submitRegistration(form);
    return;
  }

  if (form.matches("#volunteerForm")) {
    event.preventDefault();
    submitVolunteer(form);
    return;
  }

  if (form.matches("#adminLoginForm")) {
    event.preventDefault();
    submitAdminLogin(form);
    return;
  }

  if (form.matches("#editorForm")) {
    event.preventDefault();
    saveEditorForm(form);
  }
}

function normalizeCollection(items, fallback) {
  if (!Array.isArray(items) || items.length === 0) return structuredClone(fallback);
  return items.map((item, index) => ({ id: item.id || `${index}`, ...item }));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
}

function createDataSource() {
  const config = window.CLUB_CONFIG || {};
  const enabled = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  let supabase = null;
  let authSubscription = null;

  return {
    enabled,
    async init() {
      if (!enabled || window.location.protocol === "file:") return;
      const module = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
      supabase = module.createClient(config.supabaseUrl, config.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      });
    },
    async restoreSession() {
      if (!supabase) return null;
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");
      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
        url.searchParams.delete("code");
        url.searchParams.delete("state");
        window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`);
      }
      const { data } = await supabase.auth.getSession();
      return data.session || null;
    },
    async getSessionProfile() {
      if (!supabase) return null;
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return null;
      return {
        id: user.id,
        name: user.user_metadata?.full_name || user.user_metadata?.name || user.email || "User",
        email: String(user.email || "").toLowerCase(),
        picture: user.user_metadata?.avatar_url || user.user_metadata?.picture || "",
      };
    },
    watchAuthChange(callback) {
      if (!supabase) return;
      authSubscription?.unsubscribe?.();
      const { data } = supabase.auth.onAuthStateChange(async () => {
        callback(await this.getSessionProfile());
      });
      authSubscription = data?.subscription || null;
    },
    async signInWithGoogle() {
      if (!supabase) return false;
      const redirectTo = `${window.location.origin}${window.location.pathname}${window.location.hash}`;
      await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
      return true;
    },
    async signOut() {
      if (!supabase) return;
      await supabase.auth.signOut();
    },
    async loadState() {
      if (!supabase) return null;
      const [settingsRes, eventsRes, galleryRes, registrationsRes, volunteerRes, countsRes] = await Promise.all([
        supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
        supabase.from("events").select("*").order("date", { ascending: true }),
        supabase.from("gallery_items").select("*").order("created_at", { ascending: true }),
        supabase.from("registrations").select("*").order("created_at", { ascending: true }),
        supabase.from("volunteer_requests").select("*").order("created_at", { ascending: true }),
        supabase.rpc("get_registration_counts"),
      ]);

      const settings = settingsRes.data || structuredClone(defaultState.settings);
      const events = Array.isArray(eventsRes.data) && eventsRes.data.length
        ? eventsRes.data.map((item) => mapEventRow(item))
        : structuredClone(defaultState.events);
      const gallery = Array.isArray(galleryRes.data) && galleryRes.data.length
        ? galleryRes.data.map((item) => mapGalleryRow(item))
        : structuredClone(defaultState.gallery);

      return {
        settings: mapSettingsRow(settings),
        events,
        gallery,
        registrationCounts: rowsToCountMap(countsRes.data),
        registrations: Array.isArray(registrationsRes.data) ? registrationsRes.data.map((item) => mapRegistrationRow(item)) : [],
        volunteerRequests: Array.isArray(volunteerRes.data) ? volunteerRes.data.map((item) => mapVolunteerRow(item)) : [],
      };
    },
    async persistProfile(profile) {
      if (!supabase || !profile?.id) return;
      await supabase.from("profiles").upsert({
        user_id: profile.id,
        email: profile.email,
        name: profile.name || profile.email,
        picture_url: profile.picture || "",
        role: config.adminEmails?.some((email) => String(email).toLowerCase() === profile.email.toLowerCase()) ? "admin" : "member",
      });
    },
    async persistSettings(settings) {
      if (!supabase) return;
      await supabase.from("site_settings").upsert(mapSettingsToRow(settings, 1));
    },
    async persistEvent(event) {
      if (!supabase) return;
      await supabase.from("events").upsert(mapEventToRow(event));
    },
    async deleteEvent(id) {
      if (!supabase) return;
      await supabase.from("events").delete().eq("id", id);
      await supabase.from("registrations").delete().eq("event_id", id);
    },
    async persistGallery(item) {
      if (!supabase) return;
      await supabase.from("gallery_items").upsert(mapGalleryToRow(item));
    },
    async deleteGallery(id) {
      if (!supabase) return;
      await supabase.from("gallery_items").delete().eq("id", id);
    },
    async createRegistration(registration) {
      if (!supabase) return;
      await supabase.from("registrations").insert(mapRegistrationToRow(registration));
    },
    async createVolunteerRequest(request) {
      if (!supabase) return;
      await supabase.from("volunteer_requests").insert(mapVolunteerToRow(request));
    },
  };
}

function mapSettingsRow(row) {
  return {
    clubName: row.club_name || defaultState.settings.clubName,
    heroLead: row.hero_lead || defaultState.settings.heroLead,
    mission: row.mission || defaultState.settings.mission,
    whoWeAre: row.who_we_are || defaultState.settings.whoWeAre,
    safetyText: row.safety_text || defaultState.settings.safetyText,
    requestText: row.request_text || defaultState.settings.requestText,
    bringText: row.bring_text || defaultState.settings.bringText,
    libraryName: row.library_name || defaultState.settings.libraryName,
    libraryAddress: row.library_address || defaultState.settings.libraryAddress,
    nextEventTitle: row.next_event_title || defaultState.settings.nextEventTitle,
    nextEventMeta: row.next_event_meta || defaultState.settings.nextEventMeta,
  };
}

function mapSettingsToRow(settings, id = 1) {
  return {
    id,
    club_name: settings.clubName,
    hero_lead: settings.heroLead,
    mission: settings.mission,
    who_we_are: settings.whoWeAre,
    safety_text: settings.safetyText,
    request_text: settings.requestText,
    bring_text: settings.bringText,
    library_name: settings.libraryName,
    library_address: settings.libraryAddress,
    next_event_title: settings.nextEventTitle,
    next_event_meta: settings.nextEventMeta,
  };
}

function mapEventRow(row) {
  return {
    id: row.id,
    title: row.title,
    topic: row.topic,
    date: row.date,
    time: row.time,
    location: row.location,
    capacity: row.capacity,
    description: row.description,
    image: row.image || "",
  };
}

function mapEventToRow(event) {
  return {
    id: event.id,
    title: event.title,
    topic: event.topic,
    date: event.date,
    time: event.time,
    location: event.location,
    capacity: event.capacity,
    description: event.description,
    image: event.image || "",
  };
}

function mapGalleryRow(row) {
  return {
    id: row.id,
    caption: row.caption,
    alt: row.alt,
    image: row.image || "",
  };
}

function mapGalleryToRow(item) {
  return {
    id: item.id,
    caption: item.caption,
    alt: item.alt,
    image: item.image || "",
  };
}

function mapRegistrationRow(row) {
  return {
    id: row.id,
    eventId: row.event_id,
    name: row.name,
    email: row.email,
    notes: row.notes || "",
    createdAt: row.created_at,
  };
}

function mapRegistrationToRow(item) {
  return {
    id: item.id,
    user_id: authState.profile?.id || null,
    event_id: item.eventId,
    name: item.name,
    email: item.email,
    notes: item.notes || "",
  };
}

function mapVolunteerRow(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    interests: row.interests || "",
    createdAt: row.created_at,
  };
}

function mapVolunteerToRow(item) {
  return {
    id: item.id,
    user_id: authState.profile?.id || null,
    name: item.name,
    email: item.email,
    interests: item.interests || "",
  };
}

function rowsToCountMap(rows) {
  const entries = Array.isArray(rows) ? rows : [];
  return entries.reduce((accumulator, row) => {
    const eventId = row.event_id || row.eventId;
    if (eventId) {
      accumulator[eventId] = Number(row.count || row.total || 0);
    }
    return accumulator;
  }, {});
}

async function hydrateState() {
  const localState = readLocalState();
  Object.assign(appState.settings, localState.settings);
  appState.events = localState.events;
  appState.gallery = localState.gallery;
  appState.registrations = localState.registrations;
  appState.volunteerRequests = localState.volunteerRequests;

  if (!dataSource.enabled) {
    return;
  }

  try {
    await dataSource.restoreSession();
    const remoteState = await dataSource.loadState();
    if (remoteState) {
      Object.assign(appState.settings, remoteState.settings);
      appState.events = remoteState.events;
      appState.gallery = remoteState.gallery;
      appState.registrationCounts = remoteState.registrationCounts || {};
      appState.registrations = remoteState.registrations;
      appState.volunteerRequests = remoteState.volunteerRequests;
      saveState();
    }
    authState.profile = await dataSource.getSessionProfile();
    authState.isAdmin = authState.profile ? isApprovedAdmin(authState.profile.email) : false;
    dataSource.watchAuthChange((profile) => {
      authState.profile = profile;
      authState.isAdmin = profile ? isApprovedAdmin(profile.email) : false;
      if (profile) void dataSource.persistProfile(profile);
      render();
    });
  } catch (error) {
    console.warn("Backend unavailable, using local demo state.", error);
  }
}

function readLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      settings: { ...defaultState.settings, ...(parsed.settings || {}) },
      events: normalizeCollection(parsed.events, defaultState.events),
      gallery: normalizeCollection(parsed.gallery, defaultState.gallery),
      registrationCounts:
        parsed.registrationCounts && typeof parsed.registrationCounts === "object" ? parsed.registrationCounts : {},
      registrations: Array.isArray(parsed.registrations) ? parsed.registrations : [],
      volunteerRequests: Array.isArray(parsed.volunteerRequests) ? parsed.volunteerRequests : [],
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function render() {
  syncNextEventSummary();
  renderSettings();
  renderTabs();
  renderTimeline();
  renderEvents();
  renderGallery();
  renderAdminPanel();
  renderGoogleButtonState();
}

function renderSettings() {
  const { settings } = appState;
  document.title = `${settings.clubName} | Cochran Public Library`;
  document.querySelectorAll("[data-club-name]").forEach((node) => {
    node.textContent = settings.clubName;
  });
  selectors.heroLead.textContent = settings.heroLead;
  selectors.libraryName.textContent = settings.libraryName;
  selectors.libraryAddress.textContent = settings.libraryAddress;
  selectors.nextEventTitle.textContent = settings.nextEventTitle;
  selectors.nextEventMeta.textContent = settings.nextEventMeta;
  selectors.missionText.textContent = settings.mission;
  selectors.whoWeAreText.textContent = settings.whoWeAre;
  selectors.safetyText.textContent = settings.safetyText;
  selectors.requestText.textContent = settings.requestText;
  selectors.bringText.textContent = settings.bringText;
  if (selectors.eventCountTitle) selectors.eventCountTitle.textContent = `${appState.events.length} featured sessions`;
  if (selectors.eventCountCopy) selectors.eventCountCopy.textContent = "Add or edit events from the admin panel after Google sign-in.";
}

function syncNextEventSummary() {
  const nextEvent = [...appState.events].sort((left, right) => left.date.localeCompare(right.date))[0];
  if (!nextEvent) return;
  const nextTitle = nextEvent.title;
  const nextMeta = `Upcoming session · ${formatDate(nextEvent.date)} at ${nextEvent.time} · ${nextEvent.location}`;
  if (appState.settings.nextEventTitle !== nextTitle || appState.settings.nextEventMeta !== nextMeta) {
    appState.settings.nextEventTitle = nextTitle;
    appState.settings.nextEventMeta = nextMeta;
    saveState();
    void dataSource.persistSettings(appState.settings);
  }
}

function renderTabs() {
  document.querySelectorAll("[data-tab]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.tab === uiState.activeTab);
  });
  document.querySelectorAll("[data-panel]").forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.panel === uiState.activeTab);
  });
  document.querySelectorAll("[data-subtab]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.subtab === uiState.joinTab);
  });
  document.querySelectorAll("[data-subpanel]").forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.subpanel === uiState.joinTab);
  });
}

function renderTimeline() {
  const nextItems = [...appState.events].sort((left, right) => left.date.localeCompare(right.date));
  selectors.sessionTimeline.innerHTML = nextItems
    .map((event, index) => {
      const remaining = Math.max(event.capacity - countRegistrationsByEvent()[event.id], 0);
      return `
        <article class="timeline-item">
          <div class="timeline-item__index">${index + 1}</div>
          <div>
            <span class="timeline-item__title">${escapeHtml(event.title)}</span>
            <p>${escapeHtml(event.description)}</p>
          </div>
          <div class="timeline-item__meta">
            <span class="badge">${escapeHtml(event.topic)}</span>
            <span class="summary-chip">${formatDate(event.date)}</span>
            <span class="summary-chip">${remaining} spots left</span>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderEvents() {
  const registrationsByEvent = countRegistrationsByEvent();
  const featured = [...appState.events].sort((left, right) => left.date.localeCompare(right.date));

  selectors.eventGrid.innerHTML = featured
    .map((event) => {
      const remaining = Math.max(event.capacity - (registrationsByEvent[event.id] || 0), 0);
      const image = event.image || buildPlaceholder("event", event.title, event.topic);
      return `
        <article class="glass-card event-card">
          <img class="event-image" src="${escapeAttr(image)}" alt="${escapeAttr(event.title)}" />
          <div class="event-meta">
            <span>${escapeHtml(event.topic)}</span>
            <span>${formatDate(event.date)}</span>
            <span>${escapeHtml(event.time)}</span>
            <span>${remaining} spots left</span>
          </div>
          <h3>${escapeHtml(event.title)}</h3>
          <p>${escapeHtml(event.description)}</p>
          <div class="button-row">
            <button class="primary-button" type="button" data-action="register" data-event-id="${escapeAttr(event.id)}">Register</button>
            <button class="ghost-button" type="button" data-action="open-volunteer-modal">Volunteer</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderGallery() {
  selectors.galleryGrid.innerHTML = appState.gallery
    .map((item, index) => {
      const image = item.image || buildPlaceholder("gallery", item.caption, String(index + 1));
      return `
        <article class="glass-card gallery-card">
          <img class="gallery-image" src="${escapeAttr(image)}" alt="${escapeAttr(item.alt || item.caption)}" />
          <h3>${escapeHtml(item.caption)}</h3>
          <p>${escapeHtml(item.alt || "")}</p>
          ${renderAdminControls("gallery", item.id)}
        </article>
      `;
    })
    .join("");
}

function renderAdminControls(type, id) {
  if (!authState.isAdmin) return "";
  return `
    <div class="button-row" style="margin-top: 14px;">
      <button class="soft-button" type="button" data-action="edit-item" data-type="${escapeAttr(type)}" data-id="${escapeAttr(id)}">Edit</button>
      <button class="danger-button" type="button" data-action="delete-item" data-type="${escapeAttr(type)}" data-id="${escapeAttr(id)}">Delete</button>
    </div>
  `;
}

function renderAdminPanel() {
  const adminTitle = selectors.adminStatusTitle;
  const adminCopy = selectors.adminStatusCopy;
  const panel = selectors.adminPanel;

  if (!authState.isAdmin) {
    if (adminTitle) adminTitle.textContent = "Locked";
    if (adminCopy) {
      adminCopy.textContent = authState.profile
        ? `Signed in as ${authState.profile.email}, but that account is not approved for admin access yet.`
        : "Sign in with the approved Google account to unlock content editing.";
    }
    panel.innerHTML = `
      <div class="editor-block">
        <p class="field-help">Admin access is limited to approved Google accounts. The master account is ${escapeHtml(getAdminEmails()[0] || "not set")}.</p>
        <div class="button-row" style="margin-top: 12px;">
          <button class="primary-button" type="button" data-action="admin-login">Admin login</button>
        </div>
      </div>
      <div class="editor-block">
        <h3>Production security checklist</h3>
        <ul class="checklist">
          <li>Serve the site only over HTTPS and enable HSTS on the server.</li>
          <li>Verify Google ID tokens on the backend before creating sessions.</li>
          <li>Store sessions in HttpOnly, Secure, SameSite cookies.</li>
          <li>Use parameterized queries, rate limits, and generic error messages.</li>
          <li>Add a strict CSP header and avoid unsafe HTML insertion.</li>
        </ul>
      </div>
    `;
    return;
  }

  if (adminTitle) adminTitle.textContent = "Unlocked";
  if (adminCopy) {
    adminCopy.textContent = dataSource.enabled
      ? `Signed in as ${authState.profile?.email || "admin"}. Your content changes sync to Supabase.`
      : `Signed in as ${authState.profile?.email || "admin"}. Changes save in this browser for the prototype.`;
  }

  panel.innerHTML = `
    <div class="admin-toolbar">
      <div>
        <strong>${escapeHtml(authState.profile?.name || "Admin")}</strong>
        <div class="muted">${escapeHtml(authState.profile?.email || "")}</div>
      </div>
      <div class="button-row">
        <button class="ghost-button" type="button" data-action="admin-logout">Log out</button>
      </div>
    </div>

    <div class="editor-block">
      <h3>Site settings</h3>
      <div class="field-grid">
        <label class="field-group field-group--full">
          <span>Club name</span>
          <input id="settingClubName" value="${escapeAttr(appState.settings.clubName)}" />
        </label>
        <label class="field-group field-group--full">
          <span>Library name</span>
          <input id="settingLibraryName" value="${escapeAttr(appState.settings.libraryName)}" />
        </label>
        <label class="field-group field-group--full">
          <span>Library address</span>
          <input id="settingLibraryAddress" value="${escapeAttr(appState.settings.libraryAddress)}" />
        </label>
        <label class="field-group field-group--full">
          <span>Hero intro</span>
          <textarea id="settingHeroLead">${escapeHtml(appState.settings.heroLead)}</textarea>
        </label>
        <label class="field-group field-group--full">
          <span>Mission</span>
          <textarea id="settingMission">${escapeHtml(appState.settings.mission)}</textarea>
        </label>
        <label class="field-group field-group--full">
          <span>Who we are</span>
          <textarea id="settingWhoWeAre">${escapeHtml(appState.settings.whoWeAre)}</textarea>
        </label>
        <label class="field-group field-group--full">
          <span>Safety copy</span>
          <textarea id="settingSafetyText">${escapeHtml(appState.settings.safetyText)}</textarea>
        </label>
        <label class="field-group field-group--full">
          <span>What we request</span>
          <textarea id="settingRequestText">${escapeHtml(appState.settings.requestText)}</textarea>
        </label>
        <label class="field-group field-group--full">
          <span>What we bring</span>
          <textarea id="settingBringText">${escapeHtml(appState.settings.bringText)}</textarea>
        </label>
      </div>
      <div class="button-row" style="margin-top: 14px;">
        <button class="primary-button" type="button" data-action="save-settings">Save site settings</button>
      </div>
    </div>

    <div class="editor-block">
      <div class="summary-row">
        <h3>Events</h3>
        <button class="soft-button" type="button" data-action="add-item" data-type="event">Add event</button>
      </div>
      <div class="list-stack">${renderAdminList(appState.events, "event")}</div>
    </div>

    <div class="editor-block">
      <div class="summary-row">
        <h3>Gallery</h3>
        <button class="soft-button" type="button" data-action="add-item" data-type="gallery">Add photo</button>
      </div>
      <div class="list-stack">${renderAdminList(appState.gallery, "gallery")}</div>
    </div>

    <div class="editor-block">
      <h3>Registrations</h3>
      <div class="list-stack">${renderRegistrationList()}</div>
    </div>

    <div class="editor-block">
      <h3>Volunteer requests</h3>
      <div class="list-stack">${renderVolunteerList()}</div>
    </div>
  `;
}

function renderAdminList(items, type) {
  if (items.length === 0) return `<div class="empty-state">No ${type} items yet.</div>`;
  return items
    .map((item) => {
      const label =
        type === "event"
          ? `${formatDate(item.date)} · ${item.time || ""}`
          : `${item.alt || item.caption || "Gallery item"}`;
      const title = item.title || item.caption || "Untitled";
      const summary = item.description || item.alt || "";
      return `
        <div class="list-row">
          <div>
            <strong>${escapeHtml(title)}</strong>
            <p>${escapeHtml(label)}</p>
            <p>${escapeHtml(summary)}</p>
          </div>
          <div class="button-row">
            <button class="soft-button" type="button" data-action="edit-item" data-type="${escapeAttr(type)}" data-id="${escapeAttr(item.id)}">Edit</button>
            <button class="danger-button" type="button" data-action="delete-item" data-type="${escapeAttr(type)}" data-id="${escapeAttr(item.id)}">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderRegistrationList() {
  if (appState.registrations.length === 0) return `<div class="empty-state">No registrations yet.</div>`;
  return [...appState.registrations]
    .reverse()
    .map((registration) => {
      const event = appState.events.find((entry) => entry.id === registration.eventId);
      return `
        <div class="list-row">
          <div>
            <strong>${escapeHtml(registration.name)}</strong>
            <p>${escapeHtml(registration.email)}</p>
            <p>${escapeHtml(event ? event.title : "Unknown event")}</p>
          </div>
          <div class="summary-chip">${formatDateTime(registration.createdAt)}</div>
        </div>
      `;
    })
    .join("");
}

function renderVolunteerList() {
  if (appState.volunteerRequests.length === 0) return `<div class="empty-state">No volunteer requests yet.</div>`;
  return [...appState.volunteerRequests]
    .reverse()
    .map((request) => {
      return `
        <div class="list-row">
          <div>
            <strong>${escapeHtml(request.name)}</strong>
            <p>${escapeHtml(request.email)}</p>
            <p>${escapeHtml(request.interests || "No notes provided")}</p>
          </div>
          <div class="summary-chip">${formatDateTime(request.createdAt)}</div>
        </div>
      `;
    })
    .join("");
}

function renderGoogleButtonState() {
  if (!selectors.googleSignInBtn) return;
  if (authState.profile) {
    selectors.googleSignInBtn.textContent = authState.profile.name ? `Signed in as ${authState.profile.name}` : "Signed in";
    selectors.googleSignInBtn.disabled = false;
    return;
  }
  selectors.googleSignInBtn.textContent = "Sign in with Google";
  selectors.googleSignInBtn.disabled = false;
}

function setupGoogleAuth() {
  if (!CLUB_CONFIG.googleClientId) return;
  const timer = window.setInterval(() => {
    if (window.google?.accounts?.id) {
      window.clearInterval(timer);
      window.google.accounts.id.initialize({
        client_id: CLUB_CONFIG.googleClientId,
        callback: handleGoogleCredential,
      });
    }
  }, 250);
}

function startGoogleSignIn() {
  if (dataSource.enabled && window.location.protocol !== "file:") {
    void dataSource.signInWithGoogle().catch(() => showModalMessage("Google sign-in could not start. Check your Supabase project settings."));
    return;
  }

  if (window.google?.accounts?.id && CLUB_CONFIG.googleClientId) {
    window.google.accounts.id.prompt();
    return;
  }

  openModal(`
    <h3>Google sign-in setup</h3>
    <p>Add your Google OAuth client ID in <strong>window.CLUB_CONFIG.googleClientId</strong> to enable real Google sign-in. Until then, this site still works as a local prototype.</p>
    <form class="modal__form" id="adminLoginForm">
      <div class="field-grid">
        <label class="field-group field-group--full">
          <span>Your name</span>
          <input name="name" placeholder="Your name" />
        </label>
        <label class="field-group field-group--full">
          <span>Google account email</span>
          <input name="email" type="email" placeholder="you@example.com" required />
        </label>
      </div>
      <div class="modal__actions">
        <button class="ghost-button" type="button" data-action="close-modal">Cancel</button>
        <button class="primary-button" type="submit">Use demo sign-in</button>
      </div>
    </form>
  `);
}

function handleGoogleCredential(response) {
  if (!response?.credential) return;
  const payload = decodeJwt(response.credential);
  const email = String(payload.email || "").toLowerCase();
  authState.profile = {
    name: payload.name || payload.email || "Google user",
    email,
    picture: payload.picture || "",
  };
  authState.isAdmin = isApprovedAdmin(email);
  render();
}

function submitAdminLogin(form) {
  const data = new FormData(form);
  const email = String(data.get("email") || "").trim().toLowerCase();
  const name = String(data.get("name") || "Admin").trim() || "Admin";
  if (!email) {
    showModalMessage("Please enter the Google account email.");
    return;
  }
  authState.profile = { name, email, picture: "" };
  authState.isAdmin = isApprovedAdmin(email);
  if (!authState.isAdmin) {
    showModalMessage("That account is not approved for admin access yet.");
    return;
  }
  closeModal();
  render();
}

function openRegistrationModal(eventId) {
  uiState.registeringEventId = eventId;
  const event = appState.events.find((entry) => entry.id === eventId);
  if (!event) return;

  openModal(`
    <h3>Register for ${escapeHtml(event.title)}</h3>
    <p>${escapeHtml(formatDate(event.date))} · ${escapeHtml(event.time)} · ${escapeHtml(event.location)}</p>
    <form class="modal__form" id="registrationForm">
      <div class="field-grid">
        <label class="field-group field-group--full">
          <span>Name</span>
          <input name="name" value="${escapeAttr(authState.profile?.name || "")}" placeholder="Your name" required />
        </label>
        <label class="field-group field-group--full">
          <span>Email</span>
          <input name="email" type="email" value="${escapeAttr(authState.profile?.email || "")}" placeholder="you@example.com" required />
        </label>
        <label class="field-group field-group--full">
          <span>Notes</span>
          <textarea name="notes" placeholder="Anything we should know?"></textarea>
        </label>
      </div>
      <div class="modal__actions">
        <button class="ghost-button" type="button" data-action="close-modal">Cancel</button>
        <button class="primary-button" type="submit">Submit registration</button>
      </div>
    </form>
  `);
}

function openVolunteerModal() {
  openModal(`
    <h3>Volunteer signup</h3>
    <p>Help teach, set up, organize supplies, or support check-in for one session or the whole summer.</p>
    <form class="modal__form" id="volunteerForm">
      <div class="field-grid">
        <label class="field-group field-group--full">
          <span>Name</span>
          <input name="name" value="${escapeAttr(authState.profile?.name || "")}" placeholder="Your name" required />
        </label>
        <label class="field-group field-group--full">
          <span>Email</span>
          <input name="email" type="email" value="${escapeAttr(authState.profile?.email || "")}" placeholder="you@example.com" required />
        </label>
        <label class="field-group field-group--full">
          <span>What would you like to help with?</span>
          <textarea name="interests" placeholder="Teaching, setup, check-in, photography, cleanup, or general support."></textarea>
        </label>
      </div>
      <div class="modal__actions">
        <button class="ghost-button" type="button" data-action="close-modal">Cancel</button>
        <button class="primary-button" type="submit">Submit volunteer info</button>
      </div>
    </form>
  `);
}

function submitRegistration(form) {
  const eventId = uiState.registeringEventId;
  const event = appState.events.find((entry) => entry.id === eventId);
  if (!event) return;
  if (dataSource.enabled && !authState.profile) {
    showModalMessage("Please sign in with Google before registering so your signup is tied to your account.");
    return;
  }

  const data = new FormData(form);
  const registration = {
    id: `reg-${cryptoRandom()}`,
    eventId,
    name: String(data.get("name") || "").trim(),
    email: String(data.get("email") || "").trim().toLowerCase(),
    notes: String(data.get("notes") || "").trim(),
    createdAt: new Date().toISOString(),
  };

  if (!registration.name || !registration.email) {
    showModalMessage("Please include a name and email.");
    return;
  }

  appState.registrations.push(registration);
  appState.registrationCounts[eventId] = (appState.registrationCounts[eventId] || 0) + 1;
  saveState();
  void dataSource.createRegistration(registration);
  closeModal();
  render();
  openModal(`
    <h3>You're registered</h3>
    <p>${escapeHtml(registration.name)} has been added to ${escapeHtml(event.title)}.</p>
    <div class="summary-row" style="margin-top: 18px;">
      <span class="summary-chip">${escapeHtml(registration.email)}</span>
      <span class="summary-chip">${formatDate(event.date)} · ${escapeHtml(event.time)}</span>
    </div>
    <div class="modal__actions" style="margin-top: 18px;">
      <button class="primary-button" type="button" data-action="close-modal">Close</button>
    </div>
  `);
}

function submitVolunteer(form) {
  if (dataSource.enabled && !authState.profile) {
    showModalMessage("Please sign in with Google before sending a volunteer request so we can attach it to your account.");
    return;
  }
  const data = new FormData(form);
  const request = {
    id: `vol-${cryptoRandom()}`,
    name: String(data.get("name") || "").trim(),
    email: String(data.get("email") || "").trim().toLowerCase(),
    interests: String(data.get("interests") || "").trim(),
    createdAt: new Date().toISOString(),
  };

  if (!request.name || !request.email) {
    showModalMessage("Please include a name and email.");
    return;
  }

  appState.volunteerRequests.push(request);
  saveState();
  void dataSource.createVolunteerRequest(request);
  closeModal();
  render();
  openModal(`
    <h3>Volunteer info received</h3>
    <p>Thanks, ${escapeHtml(request.name)}. We saved your volunteer interest and will use the provided contact info.</p>
    <div class="modal__actions" style="margin-top: 18px;">
      <button class="primary-button" type="button" data-action="close-modal">Close</button>
    </div>
  `);
}

function beginAdminLogin() {
  if (dataSource.enabled && window.location.protocol !== "file:") {
    startGoogleSignIn();
    return;
  }

  openModal(`
    <h3>Admin login</h3>
    <p>Use a Google account listed in the approved admin list. The current master account is ${escapeHtml(getAdminEmails()[0] || "not set")}.</p>
    <form class="modal__form" id="adminLoginForm">
      <div class="field-grid">
        <label class="field-group field-group--full">
          <span>Name</span>
          <input name="name" placeholder="Your name" />
        </label>
        <label class="field-group field-group--full">
          <span>Google account email</span>
          <input name="email" type="email" placeholder="admin@example.com" required />
        </label>
      </div>
      <div class="modal__actions">
        <button class="ghost-button" type="button" data-action="close-modal">Cancel</button>
        <button class="primary-button" type="submit">Unlock admin</button>
      </div>
    </form>
  `);
}

function openCreateModal(type) {
  uiState.editing = { type, id: null };
  openModal(buildEditorForm(type, null));
}

function openEditModal(type, id) {
  const item = getItem(type, id);
  if (!item) return;
  uiState.editing = { type, id };
  openModal(buildEditorForm(type, item));
}

function buildEditorForm(type, item) {
  const isNew = !item;
  const titleMap = {
    event: isNew ? "Add event" : "Edit event",
    gallery: isNew ? "Add gallery image" : "Edit gallery image",
  };

  const fields = {
    event: `
      <div class="field-grid">
        <label class="field-group field-group--full"><span>Title</span><input name="title" value="${escapeAttr(item?.title || "")}" required /></label>
        <label class="field-group"><span>Topic</span><input name="topic" value="${escapeAttr(item?.topic || "")}" required /></label>
        <label class="field-group"><span>Date</span><input name="date" type="date" value="${escapeAttr(item?.date || "")}" required /></label>
        <label class="field-group"><span>Time</span><input name="time" value="${escapeAttr(item?.time || "")}" required /></label>
        <label class="field-group"><span>Location</span><input name="location" value="${escapeAttr(item?.location || "")}" required /></label>
        <label class="field-group"><span>Capacity</span><input name="capacity" type="number" min="1" value="${escapeAttr(String(item?.capacity || 20))}" required /></label>
        <label class="field-group field-group--full"><span>Image URL</span><input name="image" value="${escapeAttr(item?.image || "")}" placeholder="https://..." /></label>
        <label class="field-group field-group--full"><span>Description</span><textarea name="description" required>${escapeHtml(item?.description || "")}</textarea></label>
      </div>
    `,
    gallery: `
      <div class="field-grid">
        <label class="field-group field-group--full"><span>Caption</span><input name="caption" value="${escapeAttr(item?.caption || "")}" required /></label>
        <label class="field-group field-group--full"><span>Alt text</span><input name="alt" value="${escapeAttr(item?.alt || "")}" required /></label>
        <label class="field-group field-group--full"><span>Image URL</span><input name="image" value="${escapeAttr(item?.image || "")}" placeholder="https://..." /></label>
      </div>
    `,
  };

  return `
    <h3>${titleMap[type] || "Edit item"}</h3>
    <p>Changes save to this browser as soon as you click save.</p>
    <form class="modal__form" id="editorForm">
      <input type="hidden" name="type" value="${escapeAttr(type)}" />
      ${fields[type] || ""}
      <div class="modal__actions">
        <button class="ghost-button" type="button" data-action="close-modal">Cancel</button>
        <button class="primary-button" type="submit">Save</button>
      </div>
    </form>
  `;
}

function saveEditorForm(form) {
  if (!uiState.editing) return;
  const data = new FormData(form);
  const type = String(data.get("type") || uiState.editing.type);
  const item = getItem(type, uiState.editing.id);
  const nextItem = item ? { ...item } : { id: `${type}-${cryptoRandom()}` };

  if (type === "event") {
    nextItem.title = String(data.get("title") || "").trim();
    nextItem.topic = String(data.get("topic") || "").trim();
    nextItem.date = String(data.get("date") || "").trim();
    nextItem.time = String(data.get("time") || "").trim();
    nextItem.location = String(data.get("location") || "").trim();
    nextItem.capacity = Number(data.get("capacity") || 0);
    nextItem.description = String(data.get("description") || "").trim();
    nextItem.image = String(data.get("image") || "").trim();
    upsertItem("events", nextItem);
    void dataSource.persistEvent(nextItem);
  }

  if (type === "gallery") {
    nextItem.caption = String(data.get("caption") || "").trim();
    nextItem.alt = String(data.get("alt") || "").trim();
    nextItem.image = String(data.get("image") || "").trim();
    upsertItem("gallery", nextItem);
    void dataSource.persistGallery(nextItem);
  }

  saveState();
  closeModal();
  render();
}

function deleteItem(type, id) {
  const label = type === "event" ? "event" : "gallery item";
  if (!window.confirm(`Delete this ${label}?`)) return;

  if (type === "event") {
    appState.events = appState.events.filter((item) => item.id !== id);
    appState.registrations = appState.registrations.filter((item) => item.eventId !== id);
    delete appState.registrationCounts[id];
    void dataSource.deleteEvent(id);
  }

  if (type === "gallery") {
    appState.gallery = appState.gallery.filter((item) => item.id !== id);
    void dataSource.deleteGallery(id);
  }

  saveState();
  render();
}

function saveSettingsFromForm() {
  appState.settings.clubName = document.getElementById("settingClubName")?.value.trim() || appState.settings.clubName;
  appState.settings.libraryName = document.getElementById("settingLibraryName")?.value.trim() || appState.settings.libraryName;
  appState.settings.libraryAddress = document.getElementById("settingLibraryAddress")?.value.trim() || appState.settings.libraryAddress;
  appState.settings.heroLead = document.getElementById("settingHeroLead")?.value.trim() || "";
  appState.settings.mission = document.getElementById("settingMission")?.value.trim() || "";
  appState.settings.whoWeAre = document.getElementById("settingWhoWeAre")?.value.trim() || "";
  appState.settings.safetyText = document.getElementById("settingSafetyText")?.value.trim() || "";
  appState.settings.requestText = document.getElementById("settingRequestText")?.value.trim() || "";
  appState.settings.bringText = document.getElementById("settingBringText")?.value.trim() || "";
  saveState();
  void dataSource.persistSettings(appState.settings);
  render();
}

function openModal(content) {
  uiState.modalOpen = true;
  selectors.modalDialog.innerHTML = content;
  selectors.modal.classList.remove("hidden");
  selectors.modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  uiState.modalOpen = false;
  uiState.editing = null;
  uiState.registeringEventId = null;
  selectors.modal.classList.add("hidden");
  selectors.modal.setAttribute("aria-hidden", "true");
  selectors.modalDialog.innerHTML = "";
}

function showModalMessage(message) {
  openModal(`
    <h3>Notice</h3>
    <p>${escapeHtml(message)}</p>
    <div class="modal__actions" style="margin-top: 18px;">
      <button class="primary-button" type="button" data-action="close-modal">Close</button>
    </div>
  `);
}

function isApprovedAdmin(email) {
  return getAdminEmails().includes(email.toLowerCase());
}

function getAdminEmails() {
  return Array.isArray(CLUB_CONFIG.adminEmails)
    ? CLUB_CONFIG.adminEmails.map((entry) => String(entry).toLowerCase())
    : ["andrewlieu16@gmail.com"];
}

function countRegistrationsByEvent() {
  if (appState.registrationCounts && Object.keys(appState.registrationCounts).length > 0) {
    return appState.registrationCounts;
  }
  return appState.registrations.reduce((accumulator, registration) => {
    accumulator[registration.eventId] = (accumulator[registration.eventId] || 0) + 1;
    return accumulator;
  }, {});
}

function getItem(type, id) {
  const collection = type === "event" ? appState.events : type === "gallery" ? appState.gallery : [];
  return collection.find((item) => item.id === id) || null;
}

function upsertItem(collectionName, item) {
  const list = appState[collectionName];
  const index = list.findIndex((entry) => entry.id === item.id);
  if (index === -1) list.push(item);
  else list[index] = item;
}

function formatDate(value) {
  if (!value) return "Date coming soon";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(`${value}T12:00:00`),
  );
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function decodeJwt(token) {
  const payload = token.split(".")[1] || "";
  const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), "=");
  return JSON.parse(atob(padded));
}

function cryptoRandom() {
  if (window.crypto?.getRandomValues) {
    const array = new Uint32Array(2);
    window.crypto.getRandomValues(array);
    return `${array[0].toString(36)}${array[1].toString(36)}`;
  }
  return Math.random().toString(36).slice(2);
}

function buildPlaceholder(type, label, tone) {
  const palettes = {
    event: ["#18304f", "#0f766e", "#8cc5bf", "#f4e5c7"],
    gallery: ["#0f766e", "#d28f33", "#f0d9a5", "#18304f"],
  };
  const colors = palettes[type] || palettes.event;
  const seed = String(tone || label || type);
  const accent = seed.length % 2 === 0 ? colors[1] : colors[2];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" role="img" aria-label="${escapeXml(label || "Cochran Library STEM Club")}">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${colors[0]}" />
          <stop offset="100%" stop-color="${colors[1]}" />
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.95" />
          <stop offset="100%" stop-color="${colors[3]}" stop-opacity="0.08" />
        </radialGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#bg)" rx="64" />
      <rect x="50" y="50" width="1100" height="700" rx="44" fill="url(#glow)" opacity="0.9" />
      <circle cx="980" cy="150" r="190" fill="rgba(255,255,255,0.16)" />
      <circle cx="150" cy="650" r="240" fill="rgba(255,255,255,0.12)" />
      <path d="M140 520 C260 420, 380 600, 520 490 S820 360, 980 470" fill="none" stroke="rgba(255,255,255,0.34)" stroke-width="16" stroke-linecap="round" />
      <path d="M150 260 L1060 260" stroke="rgba(255,255,255,0.16)" stroke-width="2" stroke-dasharray="6 12" />
      <text x="78" y="360" fill="#ffffff" font-family="Fraunces, Georgia, serif" font-size="62" font-weight="700">${escapeXml(label || "Cochran Library STEM Club")}</text>
      <text x="78" y="426" fill="#ffffff" font-family="Manrope, Arial, sans-serif" font-size="30" opacity="0.92">Temporary GPT-generated placeholder</text>
      <text x="78" y="468" fill="#ffffff" font-family="Manrope, Arial, sans-serif" font-size="24" opacity="0.82">Replace with your own club photos later</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("\n", " ");
}

function escapeXml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}
