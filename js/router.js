/**
 * Route skeleton — SPA navigation. No full page reloads.
 * Routes: /, /dashboard, /saved, /digest, /settings, /proof, 404.
 */

(function () {
  var ROUTES = {
    "/": { title: "Home", name: "Home" },
    "/dashboard": { title: "Dashboard", name: "Dashboard" },
    "/saved": { title: "Saved", name: "Saved" },
    "/digest": { title: "Digest", name: "Digest" },
    "/settings": { title: "Settings", name: "Settings" },
    "/proof": { title: "Proof", name: "Proof" }
  };

  var PLACEHOLDER_SUBTEXT = "This section will be built in the next step.";
  var NOT_FOUND_TITLE = "Page Not Found";
  var NOT_FOUND_SUBTEXT = "The page you are looking for does not exist.";

  var outlet = document.getElementById("route-outlet");
  var navLinks = document.getElementById("nav-links");
  var navToggle = document.getElementById("nav-toggle");

  function getPath() {
    var hash = window.location.hash.slice(1) || "/";
    return hash.charAt(0) === "/" ? hash : "/" + hash;
  }

  function render(title, subtext) {
    outlet.innerHTML =
      '<h1 class="ds-route__headline">' +
      escapeHtml(title) +
      "</h1>" +
      '<p class="ds-route__subtext">' +
      escapeHtml(subtext) +
      "</p>";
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

  function handleRoute() {
    var path = getPath();
    var config = ROUTES[path];

    if (config) {
      render(config.name, PLACEHOLDER_SUBTEXT);
      document.title = config.title + " — Job Notification App";
    } else {
      render(NOT_FOUND_TITLE, NOT_FOUND_SUBTEXT);
      document.title = NOT_FOUND_TITLE + " — Job Notification App";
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
    // Let default happen (hash change) so we don't need to pushState for hash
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
