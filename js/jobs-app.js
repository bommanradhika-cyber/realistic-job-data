/**
 * Job Notification Tracker — Dashboard, Saved, Filter, Modal.
 */

(function () {
  var STORAGE_KEY = "jobTrackerSavedIds";

  function getSavedIds() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveJob(id) {
    var ids = getSavedIds();
    if (ids.indexOf(id) === -1) {
      ids.push(id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    }
  }

  function unsaveJob(id) {
    var ids = getSavedIds().filter(function (x) { return x !== id; });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }

  function escapeHtml(s) {
    var div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function filterJobs(jobs, filters) {
    var keyword = (filters.keyword || "").toLowerCase().trim();
    var location = (filters.location || "").toLowerCase();
    var mode = (filters.mode || "").toLowerCase();
    var experience = (filters.experience || "").toLowerCase();
    var source = (filters.source || "").toLowerCase();
    var sort = filters.sort || "latest";

    var out = jobs.filter(function (j) {
      if (keyword) {
        var match = (j.title + " " + j.company).toLowerCase().indexOf(keyword) !== -1;
        if (!match) return false;
      }
      if (location && j.location.toLowerCase() !== location) return false;
      if (mode && j.mode.toLowerCase() !== mode) return false;
      if (experience && j.experience.toLowerCase() !== experience) return false;
      if (source && j.source.toLowerCase() !== source) return false;
      return true;
    });

    if (sort === "oldest") {
      out.sort(function (a, b) { return b.postedDaysAgo - a.postedDaysAgo; });
    } else {
      out.sort(function (a, b) { return a.postedDaysAgo - b.postedDaysAgo; });
    }
    return out;
  }

  function getFilterOptions(jobs) {
    var locs = {}, modes = {}, exps = {}, sources = {};
    jobs.forEach(function (j) {
      locs[j.location] = 1;
      modes[j.mode] = 1;
      exps[j.experience] = 1;
      sources[j.source] = 1;
    });
    return {
      locations: Object.keys(locs).sort(),
      modes: Object.keys(modes).sort(),
      experiences: Object.keys(exps).sort(),
      sources: Object.keys(sources).sort()
    };
  }

  function postedText(days) {
    if (days === 0) return "Today";
    if (days === 1) return "1 day ago";
    return days + " days ago";
  }

  function renderJobCard(job, isSaved) {
    return (
      '<div class="ds-job-card" data-id="' + job.id + '">' +
      '<h3 class="ds-job-card__title">' + escapeHtml(job.title) + '</h3>' +
      '<p class="ds-job-card__company">' + escapeHtml(job.company) + '</p>' +
      '<p class="ds-job-card__meta">' + escapeHtml(job.location) + ' · ' + escapeHtml(job.mode) + '</p>' +
      '<p class="ds-job-card__meta">' + escapeHtml(job.experience) + ' · ' + escapeHtml(job.salaryRange) + '</p>' +
      '<div class="ds-job-card__footer">' +
      '<span class="ds-job-card__badge">' + escapeHtml(job.source) + '</span>' +
      '<span class="ds-job-card__posted">' + postedText(job.postedDaysAgo) + '</span>' +
      '</div>' +
      '<div class="ds-job-card__actions">' +
      '<button type="button" class="ds-btn ds-btn--secondary ds-job-card__btn" data-action="view">View</button>' +
      '<button type="button" class="ds-btn ds-btn--secondary ds-job-card__btn" data-action="' + (isSaved ? "unsave" : "save") + '">' + (isSaved ? "Remove" : "Save") + '</button>' +
      '<a href="' + escapeHtml(job.applyUrl) + '" target="_blank" rel="noopener" class="ds-btn ds-btn--primary ds-job-card__btn">Apply</a>' +
      '</div>' +
      '</div>'
    );
  }

  function showModal(job) {
    var overlay = document.getElementById("job-modal-overlay");
    var content = document.getElementById("job-modal-content");
    if (!overlay || !content) return;
    content.innerHTML =
      '<h2 class="ds-modal__title">' + escapeHtml(job.title) + '</h2>' +
      '<p class="ds-modal__company">' + escapeHtml(job.company) + '</p>' +
      '<p class="ds-modal__meta">' + escapeHtml(job.location) + ' · ' + escapeHtml(job.mode) + ' · ' + escapeHtml(job.experience) + '</p>' +
      '<p class="ds-modal__description">' + escapeHtml(job.description) + '</p>' +
      '<p class="ds-modal__skills"><strong>Skills:</strong> ' + escapeHtml(job.skills.join(", ")) + '</p>' +
      '<button type="button" class="ds-btn ds-btn--primary ds-modal__close" id="job-modal-close">Close</button>';
    overlay.classList.add("is-open");
    document.getElementById("job-modal-close").onclick = closeModal;
    overlay.onclick = function (e) {
      if (e.target === overlay) closeModal();
    };
  }

  function closeModal() {
    var overlay = document.getElementById("job-modal-overlay");
    if (overlay) overlay.classList.remove("is-open");
  }

  function ensureModal() {
    if (document.getElementById("job-modal-overlay")) return;
    var overlay = document.createElement("div");
    overlay.id = "job-modal-overlay";
    overlay.className = "ds-modal";
    overlay.innerHTML = '<div class="ds-modal__inner"><div id="job-modal-content" class="ds-modal__content"></div></div>';
    document.body.appendChild(overlay);
  }

  function initDashboard(outlet) {
    ensureModal();
    var jobs = window.JOBS_DATA || [];
    var opts = getFilterOptions(jobs);

    var filterHtml =
      '<div class="ds-filter-bar">' +
      '<input type="text" class="ds-input ds-filter-bar__search" id="filter-keyword" placeholder="Search title or company" />' +
      '<select class="ds-field__select ds-filter-bar__select" id="filter-location">' +
      '<option value="">All locations</option>' +
      opts.locations.map(function (l) { return '<option value="' + escapeHtml(l) + '">' + escapeHtml(l) + '</option>'; }).join("") +
      '</select>' +
      '<select class="ds-field__select ds-filter-bar__select" id="filter-mode">' +
      '<option value="">All modes</option>' +
      opts.modes.map(function (m) { return '<option value="' + escapeHtml(m) + '">' + escapeHtml(m) + '</option>'; }).join("") +
      '</select>' +
      '<select class="ds-field__select ds-filter-bar__select" id="filter-experience">' +
      '<option value="">All experience</option>' +
      opts.experiences.map(function (e) { return '<option value="' + escapeHtml(e) + '">' + escapeHtml(e) + '</option>'; }).join("") +
      '</select>' +
      '<select class="ds-field__select ds-filter-bar__select" id="filter-source">' +
      '<option value="">All sources</option>' +
      opts.sources.map(function (s) { return '<option value="' + escapeHtml(s) + '">' + escapeHtml(s) + '</option>'; }).join("") +
      '</select>' +
      '<select class="ds-field__select ds-filter-bar__select" id="filter-sort">' +
      '<option value="latest">Latest</option>' +
      '<option value="oldest">Oldest</option>' +
      '</select>' +
      '</div>';

    function render(filtered) {
      var savedIds = getSavedIds();
      var cardsHtml = filtered.length
        ? filtered.map(function (j) { return renderJobCard(j, savedIds.indexOf(j.id) !== -1); }).join("")
        : '<p class="ds-filter-empty">No jobs match your search.</p>';
      var listEl = document.getElementById("dashboard-job-list");
      if (listEl) listEl.innerHTML = cardsHtml;
      attachCardListeners();
    }

    function getFilters() {
      return {
        keyword: document.getElementById("filter-keyword") && document.getElementById("filter-keyword").value,
        location: document.getElementById("filter-location") && document.getElementById("filter-location").value,
        mode: document.getElementById("filter-mode") && document.getElementById("filter-mode").value,
        experience: document.getElementById("filter-experience") && document.getElementById("filter-experience").value,
        source: document.getElementById("filter-source") && document.getElementById("filter-source").value,
        sort: document.getElementById("filter-sort") && document.getElementById("filter-sort").value
      };
    }

    function applyFilters() {
      var filtered = filterJobs(jobs, getFilters());
      render(filtered);
    }

    function attachCardListeners() {
      var list = document.getElementById("dashboard-job-list");
      if (!list) return;
      list.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-action]");
        if (!btn) return;
        var card = btn.closest(".ds-job-card");
        if (!card) return;
        var id = parseInt(card.getAttribute("data-id"), 10);
        var job = jobs.find(function (j) { return j.id === id; });
        if (!job) return;
        var action = btn.getAttribute("data-action");
        if (action === "view") {
          showModal(job);
        } else if (action === "save") {
          saveJob(id);
          applyFilters();
        } else if (action === "unsave") {
          unsaveJob(id);
          applyFilters();
        }
      });
    }

    outlet.innerHTML =
      '<h1 class="ds-route__headline">Dashboard</h1>' +
      '<p class="ds-route__subtext ds-route__intro">Browse and filter jobs. Save the ones you like.</p>' +
      filterHtml +
      '<div id="dashboard-job-list" class="ds-job-list"></div>';
    applyFilters();

    ["filter-keyword", "filter-location", "filter-mode", "filter-experience", "filter-source", "filter-sort"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("change", applyFilters);
    });
    var searchEl = document.getElementById("filter-keyword");
    if (searchEl) searchEl.addEventListener("input", applyFilters);
  }

  function initSaved(outlet) {
    ensureModal();
    var jobs = window.JOBS_DATA || [];
    var savedIds = getSavedIds();
    var savedJobs = jobs.filter(function (j) { return savedIds.indexOf(j.id) !== -1; });

    if (savedJobs.length === 0) {
      outlet.innerHTML =
        '<div class="ds-empty">' +
        '<h2 class="ds-empty__title">Saved jobs</h2>' +
        '<p class="ds-empty__message">Jobs you save will appear here. Nothing saved yet.</p>' +
        '</div>';
      return;
    }

    var cardsHtml = savedJobs.map(function (j) { return renderJobCard(j, true); }).join("");
    outlet.innerHTML =
      '<h1 class="ds-route__headline">Saved jobs</h1>' +
      '<p class="ds-route__subtext ds-route__intro">' + savedJobs.length + ' job' + (savedJobs.length === 1 ? '' : 's') + ' saved.</p>' +
      '<div id="saved-job-list" class="ds-job-list">' + cardsHtml + '</div>';

    document.getElementById("saved-job-list").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-action]");
      if (!btn) return;
      var card = btn.closest(".ds-job-card");
      if (!card) return;
      var id = parseInt(card.getAttribute("data-id"), 10);
      var job = jobs.find(function (j) { return j.id === id; });
      if (!job) return;
      var action = btn.getAttribute("data-action");
      if (action === "view") {
        showModal(job);
      } else if (action === "unsave") {
        unsaveJob(id);
        initSaved(outlet);
      }
    });
  }

  window.JobsApp = {
    initDashboard: initDashboard,
    initSaved: initSaved
  };
})();
