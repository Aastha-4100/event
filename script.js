const defaultEvents = [
  {
    id: "innovision-tech-fest",
    title: "Innovision Tech Fest 2026",
    date: "18 Apr 2026",
    time: "10:00 AM",
    venue: "Main Auditorium",
    department: "Computer Science Club",
    fee: "Free",
    seats: 240,
    registered: 0,
    status: "Open",
    featured: true,
    description:
      "A flagship inter-college technology fest featuring project showcases, mini hack challenges, guest sessions, and startup networking.",
    highlights: ["Project Expo", "Industry Speakers", "Team Challenges"],
    gradient: "linear-gradient(135deg, #0f766e, #2f8fd8)"
  },
  {
    id: "design-sprint-studio",
    title: "Design Sprint Studio",
    date: "22 Apr 2026",
    time: "1:30 PM",
    venue: "Innovation Lab",
    department: "School of Design",
    fee: "Rs. 150",
    seats: 80,
    registered: 0,
    status: "Open",
    featured: false,
    description:
      "A hands-on design thinking workshop where students solve a campus problem through rapid ideation, prototyping, and pitching.",
    highlights: ["UI Workshop", "Prototype Jam", "Mentor Review"],
    gradient: "linear-gradient(135deg, #ff8e72, #f7b34d)"
  },
  {
    id: "business-leadership-summit",
    title: "Business Leadership Summit",
    date: "25 Apr 2026",
    time: "11:00 AM",
    venue: "Seminar Hall B",
    department: "MBA Department",
    fee: "Rs. 200",
    seats: 120,
    registered: 0,
    status: "Closing Soon",
    featured: false,
    description:
      "A curated leadership event focused on entrepreneurship, branding, and strategic decision-making for future business leaders.",
    highlights: ["Founder Panel", "Case Competition", "Placement Talk"],
    gradient: "linear-gradient(135deg, #183153, #5468ff)"
  }
];

const defaultRegistrations = [];

const seedVersion = "2";

const demoUsers = {
  student: {
    role: "student",
    name: "Aastha Student"
  }
};

const gradients = [
  "linear-gradient(135deg, #0f766e, #2f8fd8)",
  "linear-gradient(135deg, #ff8e72, #f7b34d)",
  "linear-gradient(135deg, #183153, #5468ff)",
  "linear-gradient(135deg, #7a2b2b, #c96d42)"
];

function getQueryParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

function buildLoginRedirect(loginPage, targetPage) {
  return `${loginPage}?next=${encodeURIComponent(targetPage)}`;
}

function getCurrentPage() {
  return document.body.dataset.page || "";
}

function loadState(key, fallback) {
  const stored = localStorage.getItem(key);
  if (!stored) return fallback;

  try {
    return JSON.parse(stored);
  } catch (error) {
    return fallback;
  }
}

function saveState(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function ensureSeedData() {
  if (localStorage.getItem("campuspulse-seed-version") !== seedVersion) {
    saveState("campuspulse-events", defaultEvents);
    saveState("campuspulse-registrations", defaultRegistrations);
    localStorage.setItem("campuspulse-seed-version", seedVersion);
    return;
  }

  if (!localStorage.getItem("campuspulse-events")) {
    saveState("campuspulse-events", defaultEvents);
  }

  if (!localStorage.getItem("campuspulse-registrations")) {
    saveState("campuspulse-registrations", defaultRegistrations);
  }
}

function getEvents() {
  return loadState("campuspulse-events", defaultEvents).map((event, index) => ({
    ...event,
    featured: typeof event.featured === "boolean" ? event.featured : index === 0
  }));
}

function saveEvents(events) {
  saveState("campuspulse-events", events);
}

function getRegistrations() {
  return loadState("campuspulse-registrations", defaultRegistrations);
}

function saveRegistrations(registrations) {
  saveState("campuspulse-registrations", registrations);
}

function getSession() {
  return loadState("campuspulse-session", null);
}

function setSession(user) {
  saveState("campuspulse-session", user);
}

function clearSession() {
  localStorage.removeItem("campuspulse-session");
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function getEventById(id) {
  const events = getEvents();
  return events.find((event) => event.id === id) || events[0];
}

function getStudentRegistrations(studentEmail) {
  return getRegistrations().filter((registration) => registration.studentEmail === studentEmail);
}

function loginUser(role, email, password) {
  if (role === "student") {
    const studentMatch = email.toLowerCase().match(/^([a-z0-9._-]+)@student$/);
    if (!studentMatch) {
      return { ok: false, message: "Use student email in the format name@student." };
    }

    const studentName = studentMatch[1];
    if (!new RegExp(`^${studentName}\\d+$`, "i").test(password)) {
      return { ok: false, message: "Use password in the format name followed by numbers." };
    }

    setSession({ role: "student", email: email.toLowerCase(), name: studentName });
    return { ok: true };
  }

  if (role === "admin") {
    const adminMatch = email.toLowerCase().match(/^([a-z0-9._-]+)@admin$/);
    if (!adminMatch) {
      return { ok: false, message: "Use admin email in the format name@admin." };
    }

    const adminName = adminMatch[1];
    if (!new RegExp(`^${adminName}\\d+$`, "i").test(password)) {
      return { ok: false, message: "Use password in the format name followed by numbers." };
    }

    setSession({ role: "admin", email: email.toLowerCase(), name: adminName });
    return { ok: true };
  }
  return { ok: false, message: "Invalid role." };
}

function logoutTo(page) {
  clearSession();
  window.location.href = page;
}

function requireRole(role) {
  const session = getSession();
  if (!session || session.role !== role) {
    const loginPage = role === "admin" ? "admin-login.html" : "student-login.html";
    const nextTarget = `${window.location.pathname.split("/").pop()}${window.location.search}`;
    window.location.href = buildLoginRedirect(loginPage, nextTarget);
    return null;
  }

  return session;
}

function attachLogoutLink(id, fallbackPage) {
  const link = document.getElementById(id);
  if (!link) return;

  link.addEventListener("click", (event) => {
    event.preventDefault();
    logoutTo(fallbackPage);
  });
}

function renderEventCards() {
  const container = document.getElementById("event-list");
  if (!container) return;

  const session = getSession();

  container.innerHTML = getEvents()
    .map(
      (event) => `
        <article class="event-card">
          <div class="event-card-top" style="background:${event.gradient}">
            <div>
              <h3>Event Name: ${event.title}</h3>
            </div>
          </div>
          <div class="event-card-body">
            <p>${event.description}</p>
            <div class="event-meta">
              <span>Department: ${event.department}</span>
              <span>Date: ${event.date}</span>
              <span>Venue: ${event.venue}</span>
              <span>Registration Fee: ${event.fee}</span>
            </div>
            <div class="hero-actions">
              <a class="button button-primary" href="event-details.html?id=${event.id}">Check Details</a>
              <a class="button button-secondary" href="${
                session && session.role === "student"
                  ? `register.html?id=${event.id}`
                  : buildLoginRedirect("student-login.html", `register.html?id=${event.id}`)
              }">Register</a>
            </div>
          </div>
        </article>
      `
    )
    .join("");
}

function renderHomeMetrics() {
  const liveEventsEl = document.getElementById("metric-live-events");
  const registrationsEl = document.getElementById("metric-registrations-month");
  const departmentsEl = document.getElementById("metric-departments");
  if (!liveEventsEl || !registrationsEl || !departmentsEl) return;

  const events = getEvents();
  const registrations = getRegistrations();
  const uniqueDepartments = new Set(events.map((event) => event.department).filter(Boolean));

  liveEventsEl.textContent = String(events.length);
  registrationsEl.textContent = String(registrations.length);
  departmentsEl.textContent = String(uniqueDepartments.size);
}

function renderFeaturedEvent() {
  const container = document.getElementById("featured-event-card");
  if (!container) return;

  const allEvents = getEvents();
  const featuredEvent = allEvents.find((event) => event.featured) || allEvents[0];
  if (!featuredEvent) return;

  const openSeats = Math.max(featuredEvent.seats - featuredEvent.registered, 0);
  const tags = [
    `Department: ${featuredEvent.department}`,
    `Fee: ${featuredEvent.fee}`,
    `Status: ${featuredEvent.status}`
  ];

  container.innerHTML = `
    <p class="mini-label">Featured Event</p>
    <h3>${featuredEvent.title}</h3>
    <p>${featuredEvent.date} - ${featuredEvent.venue} - ${openSeats} seats open</p>
    <div class="pill-row">
      ${tags.map((tag) => `<span>${tag}</span>`).join("")}
    </div>
  `;
}

function renderEventDetails() {
  const container = document.getElementById("event-detail-view");
  if (!container) return;

  const event = getEventById(getQueryParam("id"));
  const session = getSession();

  container.innerHTML = `
    <section class="detail-copy">
      <div class="detail-banner" style="background:${event.gradient}">
        <div>
          <span class="tag">${event.department}</span>
          <h1>${event.title}</h1>
          <p>${event.date} - ${event.time} - ${event.venue}</p>
        </div>
      </div>
      <div class="section-header">
        <div>
          <span class="eyebrow">About the event</span>
          <h2>Everything students need before registering</h2>
        </div>
      </div>
      <p>${event.description}</p>
      <div class="key-points">
        <article><strong>Venue</strong><p>${event.venue}</p></article>
        <article><strong>Entry Fee</strong><p>${event.fee}</p></article>
        <article><strong>Open Seats</strong><p>${Math.max(event.seats - event.registered, 0)} seats left out of ${event.seats}</p></article>
      </div>
    </section>
    <aside class="detail-side">
      <div class="summary-list">
        <article><strong>Registration status</strong><p>${event.status}</p></article>
        <article><strong>Event timing</strong><p>${event.time}</p></article>
      </div>
      <div class="form-actions">
        <a class="button button-primary" href="${
          session && session.role === "student"
            ? `register.html?id=${event.id}`
            : buildLoginRedirect("student-login.html", `register.html?id=${event.id}`)
        }">Register Now</a>
        <a class="button button-secondary" href="index.html">Back to Events</a>
      </div>
    </aside>
  `;
}

function renderRegisterPage() {
  const session = requireRole("student");
  if (!session) return;

  const event = getEventById(getQueryParam("id"));
  const title = document.getElementById("register-title");
  const summary = document.getElementById("registration-summary");
  const detailsLink = document.getElementById("details-link");
  const form = document.getElementById("registration-form");
  const successCard = document.getElementById("success-card");
  const logoutLink = document.getElementById("logout-link");

  if (!summary || !form || !successCard || !title || !detailsLink) return;

  if (logoutLink) {
    logoutLink.addEventListener("click", (formEvent) => {
      formEvent.preventDefault();
      logoutTo("student-login.html");
    });
  }

  title.textContent = `Register for ${event.title}`;
  detailsLink.href = `event-details.html?id=${event.id}`;

  summary.innerHTML = `
    <span class="eyebrow">Selected event</span>
    <h2>${event.title}</h2>
    <p>${event.description}</p>
    <div class="summary-list">
      <article><strong>Date</strong><p>${event.date}</p></article>
      <article><strong>Time</strong><p>${event.time}</p></article>
      <article><strong>Venue</strong><p>${event.venue}</p></article>
      <article><strong>Fee</strong><p>${event.fee}</p></article>
    </div>
  `;

  form.addEventListener("submit", (eventObject) => {
    eventObject.preventDefault();
    const formData = new FormData(form);
    const registrations = getRegistrations();
    const events = getEvents();
    const targetEvent = events.find((item) => item.id === event.id);

    const existingRegistration = registrations.find(
      (registration) => registration.studentEmail === session.email && registration.eventId === event.id
    );

    if (existingRegistration) {
      successCard.innerHTML = `
        <span class="eyebrow">Already registered</span>
        <h2>You have already registered for this event.</h2>
        <p>Your earlier submission is still available in the student dashboard.</p>
        <a class="button button-primary" href="student-dashboard.html">Open Student Dashboard</a>
      `;
      form.classList.add("hidden");
      successCard.classList.remove("hidden");
      return;
    }

    const nextRegistration = {
      id: `reg-${Date.now()}`,
      studentEmail: session.email,
      studentName: formData.get("name"),
      department: formData.get("department"),
      year: formData.get("year"),
      phone: formData.get("phone"),
      teamSize: formData.get("teamSize"),
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.date,
      eventTime: event.time,
      eventVenue: event.venue,
      status: targetEvent && targetEvent.registered + 1 > targetEvent.seats ? "Waitlist" : "Confirmed"
    };

    registrations.push(nextRegistration);
    saveRegistrations(registrations);

    if (targetEvent) {
      targetEvent.registered += 1;
      saveEvents(events);
    }

    form.classList.add("hidden");
    successCard.classList.remove("hidden");
  });
}

function renderStudentDashboard() {
  const session = requireRole("student");
  if (!session) return;

  attachLogoutLink("student-logout-link", "student-login.html");

  const container = document.getElementById("student-registration-list");
  const greeting = document.getElementById("student-greeting");
  const registrationsStat = document.getElementById("student-stat-registrations");
  const upcomingStat = document.getElementById("student-stat-upcoming");
  const pendingStat = document.getElementById("student-stat-pending");
  if (!container) return;

  const registrations = getStudentRegistrations(session.email);
  const events = getEvents();
  if (greeting) {
    greeting.textContent = `Hello, ${session.name}`;
  }

  if (registrationsStat) {
    registrationsStat.textContent = String(registrations.length);
  }

  if (upcomingStat) {
    upcomingStat.textContent = String(registrations.filter((item) => item.status === "Confirmed").length);
  }

  if (pendingStat) {
    pendingStat.textContent = String(registrations.filter((item) => item.status !== "Confirmed").length);
  }

  container.innerHTML = registrations.length
    ? registrations
        .map(
          (registration) => {
            const relatedEvent = events.find((event) => event.id === registration.eventId);
            const eventTime = registration.eventTime || (relatedEvent ? relatedEvent.time : "-");

            return `
              <article class="table-row student-registration-card">
                <div class="student-registration-grid">
                  <div>
                    <strong>Event Name</strong>
                    <p>${registration.eventTitle}</p>
                  </div>
                  <div>
                    <strong>Date</strong>
                    <p>${registration.eventDate}</p>
                  </div>
                  <div>
                    <strong>Time</strong>
                    <p>${eventTime}</p>
                  </div>
                  <div>
                    <strong>Venue</strong>
                    <p>${registration.eventVenue}</p>
                  </div>
                  <div>
                    <strong>Status</strong>
                    <p><span class="status ${registration.status.toLowerCase()}">${registration.status}</span></p>
                  </div>
                </div>
              </article>
            `;
          }
        )
        .join("")
    : `<article class="table-row student-registration-card"><div class="student-registration-grid"><div><strong>No registrations yet</strong><p>Browse events and register to see them here.</p></div></div></article>`;
}

function renderAdminDashboard() {
  const session = requireRole("admin");
  if (!session) return;

  attachLogoutLink("admin-logout-link", "admin-login.html");

  const eventContainer = document.getElementById("admin-event-list");
  const form = document.getElementById("admin-event-form");
  const resetButton = document.getElementById("admin-form-reset");
  const eventStat = document.getElementById("admin-stat-events");
  const registrationStat = document.getElementById("admin-stat-registrations");
  if (!eventContainer || !form) return;

  function populateAdminTables() {
    const events = getEvents();
    const registrations = getRegistrations();

    if (eventStat) {
      eventStat.textContent = String(events.length);
    }

    if (registrationStat) {
      registrationStat.textContent = String(registrations.length);
    }

    eventContainer.innerHTML = events
      .map((event) => {
        const fillRate = Math.round((event.registered / event.seats) * 100);
        const statusClass = fillRate >= 80 ? "hot" : "confirmed";

        return `
          <article class="table-row admin-table-row">
            <div>
              <strong>${event.title}</strong>
              <p>${event.department}</p>
            </div>
            <div>${event.date}</div>
            <div>${event.registered}/${event.seats} registered</div>
            <div class="admin-actions-cell">
              <span class="status ${statusClass}">${fillRate}% filled</span>
              <button class="action-link" data-action="edit" data-event-id="${event.id}">Edit</button>
              <button class="action-link delete" data-action="delete" data-event-id="${event.id}">Delete</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function fillForm(event) {
    form.elements.namedItem("eventId").value = event.id;
    form.elements.namedItem("title").value = event.title;
    form.elements.namedItem("department").value = event.department;
    form.elements.namedItem("date").value = event.date;
    form.elements.namedItem("time").value = event.time;
    form.elements.namedItem("venue").value = event.venue;
    form.elements.namedItem("fee").value = event.fee;
    form.elements.namedItem("seats").value = event.seats;
    form.elements.namedItem("status").value = event.status;
    form.elements.namedItem("featured").value = String(Boolean(event.featured));
    form.elements.namedItem("description").value = event.description;
  }

  function clearForm() {
    form.reset();
    form.elements.namedItem("eventId").value = "";
    form.elements.namedItem("status").value = "Open";
    form.elements.namedItem("featured").value = "false";
  }

  populateAdminTables();

  eventContainer.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const eventId = button.dataset.eventId;
    const events = getEvents();
    const targetEvent = events.find((item) => item.id === eventId);
    if (!targetEvent) return;

    if (button.dataset.action === "edit") {
      fillForm(targetEvent);
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      return;
    }

    if (button.dataset.action === "delete") {
      const filteredEvents = events.filter((item) => item.id !== eventId);
      const filteredRegistrations = getRegistrations().filter((registration) => registration.eventId !== eventId);
      saveEvents(filteredEvents);
      saveRegistrations(filteredRegistrations);
      clearForm();
      populateAdminTables();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    let events = getEvents();
    const existingId = formData.get("eventId");
    const eventId = existingId || slugify(formData.get("title"));
    const existingEvent = events.find((item) => item.id === existingId || item.id === eventId);
    const isFeatured = formData.get("featured") === "true";

    if (isFeatured) {
      events = events.map((item) => ({ ...item, featured: false }));
    }

    const eventPayload = {
      id: eventId,
      title: formData.get("title"),
      department: formData.get("department"),
      date: formData.get("date"),
      time: formData.get("time"),
      venue: formData.get("venue"),
      fee: formData.get("fee"),
      seats: Number(formData.get("seats")),
      status: formData.get("status"),
      featured: isFeatured,
      description: formData.get("description"),
      highlights: existingEvent ? existingEvent.highlights || [] : [],
      registered: existingEvent ? existingEvent.registered : 0,
      gradient: existingEvent ? existingEvent.gradient : gradients[events.length % gradients.length]
    };

    const existingIndex = events.findIndex((item) => item.id === existingId || item.id === eventId);
    if (existingIndex >= 0) {
      events[existingIndex] = eventPayload;
    } else {
      events.push(eventPayload);
    }

    saveEvents(events);
    clearForm();
    populateAdminTables();
  });

  if (resetButton) {
    resetButton.addEventListener("click", clearForm);
  }
}

function setupLoginForm(formId, role, noteId, redirectPage) {
  const form = document.getElementById(formId);
  const note = document.getElementById(noteId);
  if (!form) return;

  const session = getSession();
  const nextPage = getQueryParam("next");
  if (session && session.role === role) {
    window.location.href = nextPage || redirectPage;
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const result = loginUser(role, String(formData.get("email")).toLowerCase(), String(formData.get("password")));

    if (!result.ok) {
      if (note) note.textContent = result.message;
      return;
    }

    window.location.href = nextPage || redirectPage;
  });
}

function init() {
  ensureSeedData();

  const page = getCurrentPage();
  if (page === "student-login") {
    setupLoginForm("student-login-form", "student", "student-login-note", "student-dashboard.html");
  }

  if (page === "admin-login") {
    setupLoginForm("admin-login-form", "admin", "admin-login-note", "admin-dashboard.html");
  }

  renderEventCards();
  renderHomeMetrics();
  renderFeaturedEvent();
  renderEventDetails();

  if (page === "register") {
    renderRegisterPage();
  }

  if (page === "student-dashboard") {
    renderStudentDashboard();
  }

  if (page === "admin-dashboard") {
    renderAdminDashboard();
  }
}

init();
