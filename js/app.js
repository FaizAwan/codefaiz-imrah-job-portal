/*
  app.js — shared behaviour: session/role guard, the app shell (header, sidebar),
  toasts, modal confirm, and the generic CRUD engine used by module.html.
*/
(function (global) {
  "use strict";

  var DB = global.JobDB;
  var DEFS = global.MODULE_DEFS;

  // ---------- Helpers ----------
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function fmtDate(iso) { if (!iso) return ""; var d = new Date(iso); return isNaN(d) ? iso : d.toISOString().slice(0, 10); }
  function fmtPkr(n) { return "PKR " + Number(n || 0).toLocaleString("en-PK"); }

  // ---------- Toasts ----------
  function toast(msg, type) {
    var wrap = $(".toasts");
    if (!wrap) { wrap = document.createElement("div"); wrap.className = "toasts"; wrap.setAttribute("role", "status"); wrap.setAttribute("aria-live", "polite"); document.body.appendChild(wrap); }
    var el = document.createElement("div");
    el.className = "toast " + (type || "info");
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(function () { el.remove(); }, 3800);
  }

  // ---------- Modal (confirm / reason prompt) ----------
  function askModal(opts) {
    return new Promise(function (resolve) {
      var back = document.createElement("div");
      back.className = "modal-backdrop open";
      var needsReason = !!opts.reason;
      back.innerHTML =
        '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle">' +
        '<h2 id="mTitle">' + esc(opts.title) + "</h2>" +
        "<p>" + esc(opts.message) + "</p>" +
        (needsReason ? '<div class="field"><label for="mReason">Reason (required)</label><textarea id="mReason"></textarea><span class="error-text" id="mErr" hidden></span></div>' : "") +
        '<div class="actions"><button class="btn btn-secondary" type="button" data-act="no">Cancel</button>' +
        '<button class="btn ' + (opts.danger ? "btn-danger" : "") + '" type="button" data-act="yes">' + esc(opts.confirmText || "Confirm") + "</button></div></div>";
      document.body.appendChild(back);
      var yes = back.querySelector('[data-act="yes"]');
      var no = back.querySelector('[data-act="no"]');
      var prev = document.activeElement;
      function close(val) { back.remove(); if (prev && prev.focus) prev.focus(); resolve(val); }
      no.addEventListener("click", function () { close(null); });
      yes.addEventListener("click", function () {
        if (needsReason) {
          var r = back.querySelector("#mReason").value.trim();
          if (!r) { var e = back.querySelector("#mErr"); e.hidden = false; e.textContent = "Please enter a reason."; return; }
          close(r);
        } else close(true);
      });
      back.addEventListener("keydown", function (e) { if (e.key === "Escape") close(null); });
      back.addEventListener("click", function (e) { if (e.target === back) close(null); });
      (needsReason ? back.querySelector("#mReason") : yes).focus();
    });
  }

  // ---------- Session & role guard ----------
  function requireRole(roles) {
    var u = DB.currentUser();
    if (!u) { location.href = "login.html"; return null; }
    if (roles && roles.indexOf(u.role) === -1) {
      document.body.innerHTML = '<main class="section"><div class="card empty"><h1>Access denied</h1><p>Your role (' + esc(u.role) + ") cannot open this page.</p><a class=\"btn\" href=\"dashboard.html\">Go to dashboard</a></div></main>";
      return null;
    }
    return u;
  }
  function logout() { localStorage.removeItem("jobportal_session"); location.href = "login.html"; }

  // ---------- Navigation (sidebar grouped by topic) ----------
  // Which modules each role can see. Employers are limited to their own data.
  var NAV = [
    { title: "Overview", items: [ { href: "dashboard.html", label: "Dashboard", roles: ["admin", "employer", "candidate"] } ] },
    { title: "People", items: [
        { href: "module.html?m=candidates", label: "Candidates", roles: ["admin", "employer"], mod: "candidates" },
        { href: "module.html?m=profiles", label: "Profiles", roles: ["admin", "candidate"], mod: "profiles" },
        { href: "module.html?m=cvs", label: "CVs", roles: ["admin", "candidate"], mod: "cvs" },
        { href: "module.html?m=skills", label: "Skills", roles: ["admin", "candidate"], mod: "skills" } ] },
    { title: "Employers", items: [
        { href: "module.html?m=employers", label: "Employers", roles: ["admin"], mod: "employers" },
        { href: "module.html?m=companies", label: "Company pages", roles: ["admin", "employer"], mod: "companies" },
        { href: "module.html?m=branches", label: "Branches", roles: ["admin", "employer"], mod: "branches" } ] },
    { title: "Jobs", items: [
        { href: "module.html?m=job_posts", label: "Job posts", roles: ["admin", "employer", "candidate"], mod: "job_posts" },
        { href: "module.html?m=categories", label: "Categories", roles: ["admin"], mod: "categories" },
        { href: "module.html?m=job_packages", label: "Job packages", roles: ["admin", "employer"], mod: "job_packages" } ] },
    { title: "Hiring", items: [
        { href: "module.html?m=applications", label: "Applications", roles: ["admin", "employer", "candidate"], mod: "applications" },
        { href: "module.html?m=screening_questions", label: "Screening questions", roles: ["admin", "employer"], mod: "screening_questions" },
        { href: "module.html?m=shortlists", label: "Shortlists", roles: ["admin", "employer"], mod: "shortlists" },
        { href: "module.html?m=interviews", label: "Interviews", roles: ["admin", "employer", "candidate"], mod: "interviews" },
        { href: "module.html?m=offers", label: "Offers", roles: ["admin", "employer", "candidate"], mod: "offers" } ] },
    { title: "Candidate tools", items: [
        { href: "module.html?m=saved_jobs", label: "Saved jobs", roles: ["candidate"], mod: "saved_jobs" },
        { href: "module.html?m=job_alerts", label: "Job alerts", roles: ["candidate"], mod: "job_alerts" } ] },
    { title: "Communication", items: [
        { href: "module.html?m=messages", label: "Messages", roles: ["admin", "employer", "candidate"], mod: "messages" },
        { href: "module.html?m=notifications", label: "Notifications", roles: ["admin", "employer", "candidate"], mod: "notifications" },
        { href: "module.html?m=contact_messages", label: "Contact messages", roles: ["admin"], mod: "contact_messages" } ] },
    { title: "Finance", items: [
        { href: "module.html?m=payments", label: "Payments", roles: ["admin"], mod: "payments" } ] },
    { title: "SaaS", items: [
        { href: "module.html?m=plans", label: "Plans", roles: ["admin"], mod: "plans" },
        { href: "module.html?m=tenants", label: "Tenants", roles: ["admin"], mod: "tenants" },
        { href: "module.html?m=subscriptions", label: "Subscriptions", roles: ["admin"], mod: "subscriptions" },
        { href: "module.html?m=subscription_payments", label: "Subscription payments", roles: ["admin"], mod: "subscription_payments" },
        { href: "tenant.html", label: "Tenant dashboard", roles: ["admin"] },
        { href: "super-admin.html", label: "Super admin panel", roles: ["admin"] } ] },
    { title: "Moderation & admin", items: [
        { href: "module.html?m=reports", label: "Reports & moderation", roles: ["admin"], mod: "reports" },
        { href: "module.html?m=users", label: "Users & roles", roles: ["admin"], mod: "users" },
        { href: "module.html?m=settings", label: "Settings", roles: ["admin"], mod: "settings" },
        { href: "module.html?m=audit_log", label: "Audit log", roles: ["admin"], mod: "audit_log" } ] },
    { title: "Tools", items: [
        { href: "reports.html", label: "Printable reports", roles: ["admin", "employer"] },
        { href: "data.html", label: "Export & import", roles: ["admin"] },
        { href: "dynamic.html", label: "Make it dynamic", roles: ["admin"] } ] }
  ];

  // Build header + sidebar for logged-in pages.
  function mountShell(active) {
    var u = DB.currentUser();
    var side = $("#sidebar");
    if (side && u) {
      var html = '<a class="brand" href="dashboard.html">Job Portal</a>';
      NAV.forEach(function (g) {
        var items = g.items.filter(function (i) { return i.roles.indexOf(u.role) !== -1; });
        if (!items.length) return;
        html += '<div class="group-title">' + esc(g.title) + "</div>";
        items.forEach(function (i) {
          var cur = active && active === i.href ? ' aria-current="page"' : "";
          html += '<a href="' + esc(i.href) + '"' + cur + ">" + esc(i.label) + "</a>";
        });
      });
      side.innerHTML = html;
    }
    var who = $("#whoami");
    if (who && u) who.textContent = u.name + " (" + u.role + ")";
    var out = $("#logoutBtn");
    if (out) out.addEventListener("click", logout);
    var menu = $("#menuBtn");
    if (menu && side) menu.addEventListener("click", function () {
      var open = side.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(open));
    });
  }

  // "Make this DYNAMIC" header button on every app page
  function dynamicButtonHtml() {
    return '<a class="btn dynamic-btn btn-sm" href="dynamic.html">Do you want to make this DYNAMIC?</a>';
  }

  // ---------- Generic CRUD engine ----------
  var state = { mod: "", q: "", filterField: "", filterValue: "", sort: "created_at", dir: "desc", page: 1, pageSize: 8 };

  function refLabel(ref, id, labelField) {
    if (!id) return "";
    var row = DB.get(ref, id);
    if (!row) return id;
    if (ref === "job_posts") return row.title;
    return row[labelField] || row.name || row.title || row.headline || row.subject || row.reference || row.status || row.id;
  }

  function cellValue(def, col, row) {
    var f = def.fields.filter(function (x) { return x.name === col; })[0];
    var v = row[col];
    if (typeof v === "boolean") return v ? '<span class="badge ok">Yes</span>' : '<span class="badge">No</span>';
    if (col === "created_at") return fmtDate(v);
    if (col === "salary_pkr" || col === "price_pkr" || col === "amount_pkr") return fmtPkr(v);
    if (col === "status") return '<span class="badge ' + statusClass(v) + '">' + esc(v) + "</span>";
    if (f && f.type === "ref") return esc(refLabel(f.ref, v, f.refLabel));
    if (col.slice(-3) === "_id" && col !== "tenant_id" && v) return esc(refLabel(col.replace("_id", "s").replace("candidates", "candidates"), v, "name"));
    return esc(v);
  }
  function statusClass(s) {
    s = String(s);
    if (["open", "active", "paid", "accepted", "resolved", "shortlisted", "offered", "completed"].indexOf(s) !== -1) return "ok";
    if (["pending", "draft", "applied", "new", "unread", "trial", "scheduled", "interview"].indexOf(s) !== -1) return "warn";
    if (["rejected", "cancelled", "reversed", "suspended", "declined", "closed", "dismissed"].indexOf(s) !== -1) return "bad";
    return "info";
  }

  // Ownership: employers see only applications & jobs tied to their own company.
  function scopedRows(mod) {
    var u = DB.currentUser();
    var rows = DB.list(mod);
    if (!u || u.role !== "employer") return rows;
    var myCompanies = DB.list("companies").filter(function (c) { return c.owner_id === u.id; }).map(function (c) { return c.id; });
    var myJobIds = DB.list("job_posts").filter(function (j) { return myCompanies.indexOf(j.company_id) !== -1 || j.posted_by === u.id; }).map(function (j) { return j.id; });
    if (mod === "job_posts") return rows.filter(function (j) { return myJobIds.indexOf(j.id) !== -1; });
    if (mod === "applications" || mod === "screening_questions" || mod === "shortlists") return rows.filter(function (r) { return myJobIds.indexOf(r.job_id) !== -1; });
    if (mod === "interviews" || mod === "offers") {
      var myApps = DB.list("applications").filter(function (a) { return myJobIds.indexOf(a.job_id) !== -1; }).map(function (a) { return a.id; });
      return rows.filter(function (r) { return myApps.indexOf(r.application_id) !== -1; });
    }
    if (mod === "companies") return rows.filter(function (c) { return c.owner_id === u.id; });
    if (mod === "branches") return rows.filter(function (b) { return myCompanies.indexOf(b.company_id) !== -1; });
    return rows;
  }

  // Render list page for a module
  function renderList(def, mod) {
    var u = DB.currentUser();
    var rows = scopedRows(mod);

    // search across visible text
    if (state.q) {
      var q = state.q.toLowerCase();
      rows = rows.filter(function (r) {
        return Object.keys(r).some(function (k) { return String(r[k]).toLowerCase().indexOf(q) !== -1; });
      });
    }
    // filter by status
    if (state.filterValue) rows = rows.filter(function (r) { return String(r.status) === state.filterValue; });

    // sort
    rows = rows.slice().sort(function (a, b) {
      var x = a[state.sort], y = b[state.sort];
      if (x == null) x = ""; if (y == null) y = "";
      if (!isNaN(Number(x)) && !isNaN(Number(y)) && x !== "" && y !== "") { x = Number(x); y = Number(y); }
      return (x < y ? -1 : x > y ? 1 : 0) * (state.dir === "asc" ? 1 : -1);
    });

    var total = rows.length;
    var pages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > pages) state.page = pages;
    var slice = rows.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);

    var canWrite = !def.readOnly && (u.role === "admin" || (u.role === "employer" && ["job_posts","applications","screening_questions","shortlists","interviews","offers","companies","branches","candidates"].indexOf(mod) !== -1));
    var canDelete = canWrite && !def.noDelete && !def.readOnly && u.role === "admin";
    var isCancelable = def.noDelete;

    var html = '<div class="toolbar">' +
      '<div class="field" style="margin:0"><label for="qSearch">Search</label><input id="qSearch" type="search" value="' + esc(state.q) + '" placeholder="Type to search"></div>' +
      '<div class="field" style="margin:0"><label for="fStatus">Filter by status</label><select id="fStatus"><option value="">All statuses</option>' + statusOptions(def, mod) + "</select></div>" +
      '<div class="field" style="margin:0"><label for="sortBy">Sort by</label><select id="sortBy">' + sortOptions(def) + '</select></div>' +
      '<div class="field" style="margin:0"><label for="sortDir">Order</label><select id="sortDir"><option value="asc"' + (state.dir === "asc" ? " selected" : "") + '>Ascending</option><option value="desc"' + (state.dir === "desc" ? " selected" : "") + ">Descending</option></select></div>" +
      (canWrite ? '<button class="btn" id="addBtn" type="button">+ New ' + esc(def.singular.toLowerCase()) + "</button>" : "") +
      "</div>";

    if (!total) {
      html += '<div class="card empty"><h3>' + (state.q || state.filterValue ? "No matches found" : "No " + esc(def.label.toLowerCase()) + " yet") + "</h3><p>" +
        (state.q || state.filterValue ? "Try clearing the search or filter." : (canWrite ? "Create the first record to get started." : "Nothing to show for your account.")) + "</p>" +
        (canWrite && !state.q && !state.filterValue ? '<button class="btn" type="button" data-empty-add>Create record</button>' : "") + "</div>";
    } else {
      html += '<div class="table-wrap"><table><caption class="sr-only" style="position:absolute;left:-9999px">' + esc(def.label) + ' list</caption><thead><tr>';
      def.listCols.forEach(function (c) { html += "<th scope=\"col\">" + esc(c.replace(/_/g, " ")) + "</th>"; });
      html += '<th scope="col">Actions</th></tr></thead><tbody>';
      slice.forEach(function (r) {
        html += "<tr>";
        def.listCols.forEach(function (c, i) { html += i === 0 ? "<td><strong>" + cellValue(def, c, r) + "</strong></td>" : "<td>" + cellValue(def, c, r) + "</td>"; });
        html += '<td><div class="actions"><button class="btn btn-ghost btn-sm" type="button" data-view="' + r.id + '">View</button>';
        if (canWrite && !def.readOnly) html += '<button class="btn btn-secondary btn-sm" type="button" data-edit="' + r.id + '">Edit</button>';
        if (canDelete) html += '<button class="btn btn-danger btn-sm" type="button" data-del="' + r.id + '">Delete</button>';
        if (isCancelable && u.role === "admin" && r.status !== "cancelled" && r.status !== "reversed") html += '<button class="btn btn-danger btn-sm" type="button" data-cancel="' + r.id + '">Cancel / Reverse</button>';
        html += "</div></td></tr>";
      });
      html += "</tbody></table></div>";
      html += '<div class="pager"><span>Showing ' + (total ? (state.page - 1) * state.pageSize + 1 : 0) + "–" + Math.min(state.page * state.pageSize, total) + " of " + total + '</span><div class="actions">' +
        '<button class="btn btn-secondary btn-sm" type="button" data-page="prev"' + (state.page <= 1 ? " disabled" : "") + ">Previous</button>" +
        '<span aria-live="polite">Page ' + state.page + " of " + pages + "</span>" +
        '<button class="btn btn-secondary btn-sm" type="button" data-page="next"' + (state.page >= pages ? " disabled" : "") + ">Next</button></div></div>";
    }
    $("#listArea").innerHTML = html;
    bindList(def, mod);
  }

  function statusOptions(def, mod) {
    var f = def.fields.filter(function (x) { return x.name === "status"; })[0];
    if (!f || !f.options) return "";
    return f.options.map(function (o) { return '<option value="' + esc(o) + '"' + (state.filterValue === o ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("");
  }
  function sortOptions(def) {
    var cols = ["created_at"].concat(def.listCols.filter(function (c) { return c !== "created_at"; }));
    return cols.map(function (c) { return '<option value="' + c + '"' + (state.sort === c ? " selected" : "") + ">" + esc(c.replace(/_/g, " ")) + "</option>"; }).join("");
  }

  function bindList(def, mod) {
    var q = $("#qSearch"); if (q) q.addEventListener("input", function () { state.q = q.value; state.page = 1; renderList(def, mod); });
    var fs = $("#fStatus"); if (fs) fs.addEventListener("change", function () { state.filterValue = fs.value; state.page = 1; renderList(def, mod); });
    var sb = $("#sortBy"); if (sb) sb.addEventListener("change", function () { state.sort = sb.value; renderList(def, mod); });
    var sd = $("#sortDir"); if (sd) sd.addEventListener("change", function () { state.dir = sd.value; renderList(def, mod); });
    var add = $("#addBtn"); if (add) add.addEventListener("click", function () { openForm(def, mod, null); });
    var ea = document.querySelector("[data-empty-add]"); if (ea) ea.addEventListener("click", function () { openForm(def, mod, null); });
    $all("[data-page]").forEach(function (b) { b.addEventListener("click", function () { state.page += b.dataset.page === "next" ? 1 : -1; renderList(def, mod); }); });
    $all("[data-view]").forEach(function (b) { b.addEventListener("click", function () { openDetail(def, mod, b.dataset.view); }); });
    $all("[data-edit]").forEach(function (b) { b.addEventListener("click", function () { openForm(def, mod, b.dataset.edit); }); });
    $all("[data-del]").forEach(function (b) { b.addEventListener("click", function () { confirmDelete(def, mod, b.dataset.del); }); });
    $all("[data-cancel]").forEach(function (b) { b.addEventListener("click", function () { confirmCancel(def, mod, b.dataset.cancel); }); });
  }

  // ----- detail view -----
  function openDetail(def, mod, id) {
    var row = DB.get(mod, id);
    if (!row) return toast("Record not found.", "error");
    var dl = "";
    Object.keys(row).forEach(function (k) {
      var val = row[k];
      var disp = typeof val === "boolean" ? (val ? "Yes" : "No") : (k.slice(-3) === "_at" ? fmtDate(val) : String(val));
      dl += "<dt>" + esc(k.replace(/_/g, " ")) + "</dt><dd>" + esc(disp) + "</dd>";
    });
    showPanel(def.singular + " details", '<div class="detail"><dl>' + dl + "</dl></div>" +
      '<div class="actions" style="margin-top:1rem"><button class="btn btn-secondary" type="button" data-close>Close</button>' +
      '<button class="btn btn-secondary" type="button" onclick="window.print()">Print</button></div>');
  }

  function showPanel(title, bodyHtml) {
    var back = document.createElement("div");
    back.className = "modal-backdrop open";
    back.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="pTitle" style="max-width:640px;max-height:90vh;overflow:auto"><h2 id="pTitle">' + esc(title) + "</h2>" + bodyHtml + "</div>";
    document.body.appendChild(back);
    var close = function () { back.remove(); };
    var c = back.querySelector("[data-close]"); if (c) c.addEventListener("click", close);
    back.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    var first = back.querySelector("button, a, input"); if (first) first.focus();
  }

  // ----- create / edit form -----
  function openForm(def, mod, id) {
    var row = id ? DB.get(mod, id) : null;
    var u = DB.currentUser();
    var html = '<form id="crudForm" novalidate class="form-grid">';
    def.fields.forEach(function (f) {
      var val = row ? row[f.name] : (f.type === "checkbox" ? false : "");
      if (!row && f.name === "posted_by") val = u.id;
      if (!row && f.name === "owner_id") val = u.id;
      if (!row && f.name === "tenant_id") val = "t1";
      var cls = (f.type === "textarea" || f.name === "description") ? "full" : "";
      html += '<div class="field ' + cls + '">';
      var reqMark = f.required ? " *" : "";
      if (f.type === "checkbox") {
        html += '<label><input type="checkbox" name="' + f.name + '" id="f_' + f.name + '"' + (val ? " checked" : "") + '> ' + esc(f.label) + "</label>";
      } else {
        html += '<label for="f_' + f.name + '">' + esc(f.label) + reqMark + "</label>";
        if (f.type === "select") {
          html += '<select id="f_' + f.name + '" name="' + f.name + '">' + (f.required ? "" : '<option value="">-- choose --</option>') + (f.required && !row ? '<option value="">-- choose --</option>' : "") +
            f.options.map(function (o) { return '<option value="' + esc(o) + '"' + (String(val) === String(o) ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select>";
        } else if (f.type === "ref") {
          html += '<select id="f_' + f.name + '" name="' + f.name + '"><option value="">-- choose --</option>' +
            DB.list(f.ref).map(function (r) { return '<option value="' + r.id + '"' + (val === r.id ? " selected" : "") + ">" + esc(refLabel(f.ref, r.id, f.refLabel)) + "</option>"; }).join("") + "</select>";
        } else if (f.type === "textarea") {
          html += '<textarea id="f_' + f.name + '" name="' + f.name + '">' + esc(val) + "</textarea>";
        } else {
          html += '<input id="f_' + f.name + '" name="' + f.name + '" type="' + (f.type || "text") + '" value="' + esc(val) + '"' +
            (f.min != null ? ' min="' + f.min + '"' : "") + (f.max != null && f.type === "number" ? ' max="' + f.max + '"' : "") + ">";
        }
      }
      if (f.hint) html += '<span class="hint" id="h_' + f.name + '">' + esc(f.hint) + "</span>";
      html += '<span class="error-text" id="e_' + f.name + '" role="alert" hidden></span></div>';
    });
    html += '<div class="actions full" style="justify-content:flex-end"><button class="btn btn-secondary" type="button" data-close>Cancel</button><button class="btn" type="submit">' + (row ? "Save changes" : "Create") + "</button></div></form>";
    showPanel((row ? "Edit " : "New ") + def.singular.toLowerCase(), html);
    var form = document.getElementById("crudForm");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = readForm(def, form);
      var errs = validate(def, data);
      showErrors(def, form, errs);
      if (Object.keys(errs).length) { toast("Please fix the highlighted fields.", "error"); return; }
      try {
        if (row) { DB.update(mod, row.id, data); toast("Record updated successfully.", "success"); }
        else { DB.create(mod, data); toast("Record created successfully.", "success"); }
        form.closest(".modal-backdrop").remove();
        renderList(def, mod);
      } catch (err) { toast(err.message || "Could not save. Please try again.", "error"); }
    });
  }

  function readForm(def, form) {
    var out = {};
    def.fields.forEach(function (f) {
      var el = form.elements[f.name];
      if (!el) return;
      if (f.type === "checkbox") out[f.name] = el.checked;
      else if (f.type === "number") out[f.name] = el.value === "" ? "" : Number(el.value);
      else out[f.name] = String(el.value).trim();
    });
    return out;
  }

  function validate(def, data) {
    var errs = {};
    def.fields.forEach(function (f) {
      var v = data[f.name];
      if (f.type === "checkbox") return;
      if (f.required && (v === "" || v == null)) { errs[f.name] = f.label + " is required."; return; }
      if (v === "" || v == null) return;
      if (f.type === "number") {
        if (isNaN(v)) errs[f.name] = f.label + " must be a number.";
        else if (f.min != null && v < f.min) errs[f.name] = f.label + " must be at least " + f.min + ".";
        else if (f.max != null && v > f.max) errs[f.name] = f.label + " must be at most " + f.max + ".";
      }
      if (f.max != null && f.type !== "number" && String(v).length > f.max) errs[f.name] = f.label + " must be " + f.max + " characters or fewer.";
      if (f.pattern && !f.pattern.test(String(v))) errs[f.name] = f.hint ? f.label + ": " + f.hint : f.label + " is not in a valid format.";
    });
    return errs;
  }

  function showErrors(def, form, errs) {
    def.fields.forEach(function (f) {
      var el = form.elements[f.name]; var e = document.getElementById("e_" + f.name);
      if (!el || !e) return;
      if (errs[f.name]) { el.setAttribute("aria-invalid", "true"); e.hidden = false; e.textContent = errs[f.name]; }
      else { el.removeAttribute("aria-invalid"); e.hidden = true; e.textContent = ""; }
    });
    var first = Object.keys(errs)[0];
    if (first && form.elements[first]) form.elements[first].focus();
  }

  // ----- delete with confirm -----
  async function confirmDelete(def, mod, id) {
    var row = DB.get(mod, id);
    var label = row ? (row[def.titleField] || row.name || id) : id;
    var ok = await askModal({ title: "Delete this record?", message: "\u201C" + label + "\u201D will be permanently removed from this browser. This cannot be undone.", confirmText: "Yes, delete", danger: true });
    if (!ok) return;
    try { DB.remove(mod, id); toast("Record deleted.", "success"); renderList(def, mod); }
    catch (err) { toast(err.message, "error"); }
  }

  // ----- cancel/reverse (finance, subscriptions, audit-style) -----
  async function confirmCancel(def, mod, id) {
    var ok = await askModal({ title: "Cancel or reverse this record?", message: "This record is kept for the audit trail. Please give a reason.", reason: true, confirmText: "Cancel / Reverse", danger: true });
    if (!ok) return;
    try { DB.cancel(mod, id, ok); toast("Record cancelled and kept for the audit trail.", "success"); renderList(def, mod); }
    catch (err) { toast(err.message, "error"); }
  }

  // Entry point used by module.html
  function initModule() {
    var params = new URLSearchParams(location.search);
    var mod = params.get("m");
    var def = DEFS[mod];
    var u = requireRole(null);
    if (!u) return;
    if (!def) { $("#listArea").innerHTML = '<div class="card empty"><h2>Unknown module</h2><p>Pick a module from the sidebar.</p></div>'; mountShell(""); return; }
    if (state.mod !== mod) { state.mod = mod; state.q = ""; state.filterValue = ""; state.sort = "created_at"; state.dir = "desc"; state.page = 1; }
    $("#pageTitle").textContent = def.label;
    $("#pageIntro").textContent = "Manage " + def.label.toLowerCase() + ": create, view, edit" + (def.noDelete ? ", cancel or reverse" : " and delete") + " records. Changes save in this browser.";
    $("#dynSlot").innerHTML = dynamicButtonHtml();
    mountShell("module.html?m=" + mod);
    renderList(def, mod);
    if (def.readOnly) $("#pageIntro").textContent += " This log is written automatically and is read only.";
  }

  global.App = {
    esc: esc, $: $, $all: $all, fmtDate: fmtDate, fmtPkr: fmtPkr,
    toast: toast, askModal: askModal, requireRole: requireRole, logout: logout,
    mountShell: mountShell, dynamicButtonHtml: dynamicButtonHtml, initModule: initModule,
    scopedRows: scopedRows, statusClass: statusClass
  };
})(window);