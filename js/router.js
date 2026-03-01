/**
 * Job Notification Tracker — SPA router.
 * Routes: /, /dashboard, /settings, /saved, /digest, /proof, 404.
 */

(function () {
  var APP_TITLE = "Job Notification Tracker";

  var outlet = document.getElementById("route-outlet");
  var navLinks = document.getElementById("nav-links");
  var navToggle = document.getElementById("nav-toggle");

  function getPath() {
    var hash = window.location.hash.slice(1) || "/";
    return hash.charAt(0) === "/" ? hash : "/" + hash;
  }

  function escapeHtml(s) {
    var div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function setActiveLink(path) {
    if (!navLinks) return;
    var segment = path === "/" ? "" : path.slice(1).split("/")[0];
    var links = navLinks.querySelectorAll(".ds-nav-bar__link");
    links.forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-route") === segment);
    });
    var brand = document.querySelector(".ds-nav-bar__brand");
    if (brand) brand.classList.toggle("is-active", path === "/");
  }

  function closeMobileNav() {
    if (navLinks) navLinks.classList.remove("is-open");
  }

  function renderLanding() {
    outlet.innerHTML =
      '<h1 class="ds-route__headline">Stop Missing The Right Jobs.</h1>' +
      '<p class="ds-route__subtext">Precision-matched job discovery delivered daily at 9AM.</p>' +
      '<div class="ds-landing__cta">' +
      '<a href="#/settings" class="ds-btn ds-btn--primary">Start Tracking</a>' +
      "</div>";
  }

  function renderSettings() {
    outlet.innerHTML =
      '<h1 class="ds-route__headline">Settings</h1>' +
      '<p class="ds-route__subtext ds-route__intro">Configure your preferences. Changes are not saved yet.</p>' +
      '<div class="ds-card ds-route__form">' +
      '<div class="ds-field">' +
      '<label class="ds-field__label" for="role-keywords">Role keywords</label>' +
      '<input type="text" id="role-keywords" class="ds-field__input" placeholder="e.g. Frontend, React, Product Manager" />' +
      "</div>" +
      '<div class="ds-field">' +
      '<label class="ds-field__label" for="locations">Preferred locations</label>' +
      '<input type="text" id="locations" class="ds-field__input" placeholder="e.g. San Francisco, Remote" />' +
      "</div>" +
      '<div class="ds-field">' +
      '<label class="ds-field__label" for="mode">Mode</label>' +
      '<select id="mode" class="ds-field__select">' +
      "<option value=\"\">Select</option>" +
      "<option value=\"remote\">Remote</option>" +
      "<option value=\"hybrid\">Hybrid</option>" +
      "<option value=\"onsite\">Onsite</option>" +
      "</select>" +
      "</div>" +
      '<div class="ds-field">' +
      '<label class="ds-field__label" for="experience">Experience level</label>' +
      '<input type="text" id="experience" class="ds-field__input" placeholder="e.g. Mid-level, Senior" />' +
      "</div>" +
      "</div>";
  }

  function renderDashboard() {
    if (window.JobsApp && window.JobsApp.initDashboard) {
      window.JobsApp.initDashboard(outlet);
    } else {
      outlet.innerHTML =
        '<div class="ds-empty">' +
        '<h2 class="ds-empty__title">No jobs yet</h2>' +
        '<p class="ds-empty__message">In the next step, you will load a realistic dataset.</p>' +
        "</div>";
    }
  }

  function renderSaved() {
    if (window.JobsApp && window.JobsApp.initSaved) {
      window.JobsApp.initSaved(outlet);
    } else {
      outlet.innerHTML =
        '<div class="ds-empty">' +
        '<h2 class="ds-empty__title">Saved jobs</h2>' +
        '<p class="ds-empty__message">Jobs you save will appear here. Nothing saved yet.</p>' +
        "</div>";
    }
  }

  function renderDigest() {
    outlet.innerHTML =
      '<div class="ds-empty">' +
      '<h2 class="ds-empty__title">Daily digest</h2>' +
      '<p class="ds-empty__message">Your daily summary of matched jobs will appear here. This feature will be built in a later step.</p>' +
      "</div>";
  }

  function renderProof() {
    outlet.innerHTML =
      '<h1 class="ds-route__headline">Proof</h1>' +
      '<p class="ds-route__subtext">Placeholder for artifact collection. No logic yet.</p>';
  }

  function renderNotFound() {
    outlet.innerHTML =
      '<h1 class="ds-route__headline">Page Not Found</h1>' +
      '<p class="ds-route__subtext">The page you are looking for does not exist.</p>';
  }

  function handleRoute() {
    var path = getPath();

    switch (path) {
      case "/":
        renderLanding();
        document.title = "Home — " + APP_TITLE;
        break;
      case "/dashboard":
        renderDashboard();
        document.title = "Dashboard — " + APP_TITLE;
        break;
      case "/settings":
        renderSettings();
        document.title = "Settings — " + APP_TITLE;
        break;
      case "/saved":
        renderSaved();
        document.title = "Saved — " + APP_TITLE;
        break;
      case "/digest":
        renderDigest();
        document.title = "Digest — " + APP_TITLE;
        break;
      case "/proof":
        renderProof();
        document.title = "Proof — " + APP_TITLE;
        break;
      default:
        renderNotFound();
        document.title = "Page Not Found — " + APP_TITLE;
    }

    setActiveLink(path);
    closeMobileNav();
  }

  function onNavClick(e) {
    var a = e.target.closest("a");
    if (!a || !a.classList.contains("ds-nav-bar__link")) return;
    var path = (a.getAttribute("href") || "").slice(1) || "/";
    var currentPath = getPath();
    if (path === currentPath) {
      e.preventDefault();
      return;
    }
  }

  if (navLinks) {
    navLinks.addEventListener("click", onNavClick);
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      navLinks.classList.toggle("is-open");
      var isOpen = navLinks.classList.contains("is-open");
      navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });
  }

  window.addEventListener("hashchange", handleRoute);
  handleRoute();
})();
