/*
  data.js — the ONLY file that touches localStorage.
  Each module exposes: list(), get(id), create(obj), update(id, patch), remove(id).
  Screens call these functions only. To move to a real API later, replace the
  bodies of these functions with fetch() calls; the screens stay the same.
*/
(function (global) {
  "use strict";

  var STORE_KEY = "jobportal_v1";
  var AUDIT_MODULE = "auditlog";

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function nowIso() { return new Date().toISOString(); }

  // ---------- Sample data (realistic, fictional, Pakistan-based) ----------
  function seed() {
    var t = nowIso();
    var d = { users: [], tenants: [], plans: [], subscriptions: [], subscription_payments: [],
      categories: [], skills: [], employers: [], companies: [], branches: [], job_posts: [],
      job_packages: [], payments: [], candidates: [], profiles: [], cvs: [], applications: [],
      screening_questions: [], shortlists: [], interviews: [], offers: [], saved_jobs: [],
      job_alerts: [], messages: [], reports: [], notifications: [], contact_messages: [],
      settings: [], audit_log: [] };

    d.tenants.push({ id: "t1", name: "Demo Tenant - Lahore HQ", slug: "lahore-hq", status: "active", created_at: t, updated_at: t });
    d.plans.push(
      { id: "p1", name: "Starter", price_pkr: 6000, interval: "month", max_jobs: 10, status: "active", created_at: t, updated_at: t },
      { id: "p2", name: "Growth", price_pkr: 12000, interval: "month", max_jobs: 50, status: "active", created_at: t, updated_at: t }
    );
    d.users.push(
      { id: "u1", name: "Admin User", email: "admin@demo.local", role: "admin", status: "active", tenant_id: "t1", created_at: t, updated_at: t },
      { id: "u2", name: "Ayesha Khan", email: "employer@demo.local", role: "employer", status: "active", tenant_id: "t1", created_at: t, updated_at: t },
      { id: "u3", name: "Bilal Ahmed", email: "candidate@demo.local", role: "candidate", status: "active", tenant_id: "t1", created_at: t, updated_at: t },
      { id: "u4", name: "Sara Malik", email: "sara@demo.local", role: "candidate", status: "active", tenant_id: "t1", created_at: t, updated_at: t },
      { id: "u5", name: "Usman Tariq", email: "usman.employer@demo.local", role: "employer", status: "suspended", tenant_id: "t1", created_at: t, updated_at: t }
    );
    d.categories.push(
      { id: "c1", name: "Software & IT", status: "active", created_at: t, updated_at: t },
      { id: "c2", name: "Accounting & Finance", status: "active", created_at: t, updated_at: t },
      { id: "c3", name: "Marketing & Sales", status: "active", created_at: t, updated_at: t },
      { id: "c4", name: "Human Resources", status: "active", created_at: t, updated_at: t }
    );
    d.skills.push(
      { id: "s1", name: "JavaScript", category: "Software & IT", created_at: t, updated_at: t },
      { id: "s2", name: "Excel", category: "Accounting & Finance", created_at: t, updated_at: t },
      { id: "s3", name: "SEO", category: "Marketing & Sales", created_at: t, updated_at: t },
      { id: "s4", name: "Recruitment", category: "Human Resources", created_at: t, updated_at: t }
    );
    d.companies.push(
      { id: "co1", name: "Indus Software Labs", industry: "Software & IT", city: "Lahore", website: "https://example.com/indus", owner_id: "u2", tenant_id: "t1", created_at: t, updated_at: t },
      { id: "co2", name: "Karachi Finance House", industry: "Accounting & Finance", city: "Karachi", website: "https://example.com/kfh", owner_id: "u5", tenant_id: "t1", created_at: t, updated_at: t }
    );
    d.employers.push(
      { id: "e1", user_id: "u2", company_id: "co1", title: "HR Manager", phone: "+92 300 1234567", status: "active", created_at: t, updated_at: t },
      { id: "e2", user_id: "u5", company_id: "co2", title: "Founder", phone: "+92 321 7654321", status: "active", created_at: t, updated_at: t }
    );
    d.branches.push(
      { id: "b1", company_id: "co1", name: "Lahore Head Office", city: "Lahore", address: "Gulberg III, Lahore", status: "active", created_at: t, updated_at: t },
      { id: "b2", company_id: "co2", name: "Karachi Branch", city: "Karachi", address: "Clifton Block 5, Karachi", status: "active", created_at: t, updated_at: t }
    );
    d.job_posts.push(
      { id: "j1", title: "Junior JavaScript Developer", company_id: "co1", category: "Software & IT", city: "Lahore", type: "Full-time", salary_pkr: 90000, description: "Build and maintain web interfaces with HTML, CSS and JavaScript.", status: "open", posted_by: "u2", created_at: t, updated_at: t },
      { id: "j2", title: "Accounts Officer", company_id: "co2", category: "Accounting & Finance", city: "Karachi", type: "Full-time", salary_pkr: 75000, description: "Maintain ledgers, reconciliations and monthly reports.", status: "open", posted_by: "u5", created_at: t, updated_at: t },
      { id: "j3", title: "SEO Specialist", company_id: "co1", category: "Marketing & Sales", city: "Lahore", type: "Part-time", salary_pkr: 50000, description: "Improve organic search rankings for client websites.", status: "draft", posted_by: "u2", created_at: t, updated_at: t }
    );
    d.job_packages.push(
      { id: "pk1", name: "Standard Listing", price_pkr: 2500, duration_days: 30, status: "active", created_at: t, updated_at: t },
      { id: "pk2", name: "Featured Listing", price_pkr: 5000, duration_days: 30, status: "active", created_at: t, updated_at: t }
    );
    d.payments.push(
      { id: "pay1", user_id: "u2", package_id: "pk1", amount_pkr: 2500, method: "Bank transfer", reference: "TRX-1001", status: "paid", reason: "", created_at: t, updated_at: t }
    );
    d.candidates.push(
      { id: "ca1", user_id: "u3", headline: "Frontend Developer", city: "Lahore", phone: "+92 333 1112233", status: "active", created_at: t, updated_at: t },
      { id: "ca2", user_id: "u4", headline: "Chartered Accountant (ACCA)", city: "Karachi", phone: "+92 345 4445566", status: "active", created_at: t, updated_at: t }
    );
    d.profiles.push(
      { id: "pr1", candidate_id: "ca1", summary: "Two years building responsive websites.", experience_years: 2, education: "BSCS, UET Lahore", created_at: t, updated_at: t },
      { id: "pr2", candidate_id: "ca2", summary: "Five years in corporate accounting and audit.", experience_years: 5, education: "ACCA, Karachi", created_at: t, updated_at: t }
    );
    d.cvs.push(
      { id: "cv1", candidate_id: "ca1", file_name: "bilal-cv.pdf", size_kb: 240, is_default: true, created_at: t, updated_at: t },
      { id: "cv2", candidate_id: "ca2", file_name: "sara-cv.pdf", size_kb: 310, is_default: true, created_at: t, updated_at: t }
    );
    d.screening_questions.push(
      { id: "sq1", job_id: "j1", question: "Have you built a site with vanilla JavaScript?", answer_type: "yes/no", required: true, created_at: t, updated_at: t },
      { id: "sq2", job_id: "j2", question: "Are you comfortable with Excel pivot tables?", answer_type: "yes/no", required: true, created_at: t, updated_at: t }
    );
    d.applications.push(
      { id: "ap1", job_id: "j1", candidate_id: "ca1", status: "shortlisted", cover_note: "Excited to join your team.", created_at: t, updated_at: t },
      { id: "ap2", job_id: "j2", candidate_id: "ca2", status: "applied", cover_note: "Five years of relevant audit experience.", created_at: t, updated_at: t },
      { id: "ap3", job_id: "j1", candidate_id: "ca2", status: "rejected", cover_note: "", created_at: t, updated_at: t }
    );
    d.shortlists.push(
      { id: "sl1", job_id: "j1", application_id: "ap1", note: "Strong portfolio", created_at: t, updated_at: t }
    );
    d.interviews.push(
      { id: "iv1", application_id: "ap1", scheduled_at: "2030-01-15T10:00", mode: "Online", status: "scheduled", created_at: t, updated_at: t }
    );
    d.offers.push(
      { id: "of1", application_id: "ap1", salary_pkr: 90000, start_date: "2030-02-01", status: "pending", created_at: t, updated_at: t }
    );
    d.saved_jobs.push({ id: "sv1", candidate_id: "ca2", job_id: "j1", created_at: t, updated_at: t });
    d.job_alerts.push({ id: "al1", candidate_id: "ca1", keyword: "JavaScript", city: "Lahore", frequency: "daily", status: "active", created_at: t, updated_at: t });
    d.messages.push({ id: "m1", from_user: "u2", to_user: "u3", subject: "Interview invite", body: "Please confirm your interview slot.", status: "unread", created_at: t, updated_at: t });
    d.reports.push({ id: "rp1", job_id: "j3", reason: "Salary information unclear", status: "open", created_at: t, updated_at: t });
    d.notifications.push({ id: "n1", user_id: "u3", title: "Application received", body: "Your application for Junior JavaScript Developer was received.", read: false, created_at: t, updated_at: t });
    d.contact_messages.push({ id: "cm1", name: "Visitor One", email: "visitor@example.com", subject: "Pricing question", message: "Is there a discount for annual billing?", status: "new", created_at: t, updated_at: t });
    d.settings.push(
      { id: "st1", key: "site_name", value: "Job Portal Demo", created_at: t, updated_at: t },
      { id: "st2", key: "currency", value: "PKR", created_at: t, updated_at: t }
    );
    d.subscriptions.push({ id: "sb1", tenant_id: "t1", plan_id: "p1", status: "active", started_at: t, ends_at: "2030-12-31", cancel_reason: "", created_at: t, updated_at: t });
    d.subscription_payments.push({ id: "sp1", subscription_id: "sb1", amount_pkr: 6000, method: "Card (demo)", reference: "SUB-2001", status: "paid", reason: "", created_at: t, updated_at: t });
    d.audit_log.push({ id: "al-1", action: "create", module: "users", record_id: "u1", summary: "Seeded admin user", actor: "system", created_at: t, updated_at: t });
    return d;
  }

  // ---------- Storage primitives ----------
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) { var s = seed(); save(s); return s; }
      return JSON.parse(raw);
    } catch (e) {
      var fresh = seed(); save(fresh); return fresh;
    }
  }
  function save(d) { localStorage.setItem(STORE_KEY, JSON.stringify(d)); }

  // Current session (demo auth only, no real passwords)
  function currentUser() {
    try { return JSON.parse(localStorage.getItem("jobportal_session") || "null"); } catch (e) { return null; }
  }
  function actorName() { var u = currentUser(); return u ? u.name : "anonymous"; }

  function audit(action, module, recordId, summary) {
    var d = load();
    var t = nowIso();
    d.audit_log.push({ id: uid(), action: action, module: module, record_id: recordId || "", summary: summary || "", actor: actorName(), created_at: t, updated_at: t });
    save(d);
  }

  // ---------- Generic module API ----------
  // Every module keeps its own array under the same name in the store.
  var MODULES = ["users","tenants","plans","subscriptions","subscription_payments","categories","skills","employers","companies","branches","job_posts","job_packages","payments","candidates","profiles","cvs","applications","screening_questions","shortlists","interviews","offers","saved_jobs","job_alerts","messages","reports","notifications","contact_messages","settings","audit_log"];

  // Modules that must never erase a record: Cancel/Reverse with a reason instead.
  var NO_DELETE = ["payments","audit_log","subscriptions","subscription_payments"];

  function list(mod) { return (load()[mod] || []).slice(); }
  function get(mod, id) {
    var rows = load()[mod] || [];
    for (var i = 0; i < rows.length; i++) if (rows[i].id === id) return rows[i];
    return null;
  }
  function create(mod, obj) {
    if (mod === AUDIT_MODULE) throw new Error("The audit log is read-only.");
    var d = load();
    if (!d[mod]) d[mod] = [];
    var row = Object.assign({}, obj, { id: uid(), created_at: nowIso(), updated_at: nowIso() });
    d[mod].push(row);
    save(d);
    audit("create", mod, row.id, "Created " + (row.name || row.title || row.question || row.subject || row.id));
    return row;
  }
  function update(mod, id, patch) {
    if (mod === AUDIT_MODULE) throw new Error("The audit log is read-only.");
    var d = load();
    var rows = d[mod] || [];
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].id === id) {
        rows[i] = Object.assign({}, rows[i], patch, { updated_at: nowIso() });
        save(d);
        audit("update", mod, id, "Updated " + (rows[i].name || rows[i].title || id));
        return rows[i];
      }
    }
    throw new Error("Record not found.");
  }
  function remove(mod, id) {
    if (NO_DELETE.indexOf(mod) !== -1) throw new Error("This record cannot be deleted. Use Cancel or Reverse instead.");
    var d = load();
    var before = (d[mod] || []).length;
    d[mod] = (d[mod] || []).filter(function (r) { return r.id !== id; });
    if (d[mod].length === before) throw new Error("Record not found.");
    save(d);
    audit("delete", mod, id, "Deleted record");
    return true;
  }
  // Cancel / reverse a record with a mandatory reason (for finance & audit-style modules).
  function cancel(mod, id, reason, statusValue) {
    if (!reason || !reason.trim()) throw new Error("A reason is required.");
    var patch = { status: statusValue || "cancelled", reason: reason.trim() };
    if (mod === "subscriptions") patch = { status: "cancelled", cancel_reason: reason.trim() };
    var row = update(mod, id, patch);
    audit("cancel", mod, id, "Cancelled/reversed: " + reason.trim());
    return row;
  }

  // ---------- Export / import / reset ----------
  function exportJson() { return JSON.stringify(load(), null, 2); }
  function importJson(text) {
    var parsed;
    try { parsed = JSON.parse(text); } catch (e) { throw new Error("The file is not valid JSON."); }
    if (!parsed || typeof parsed !== "object") throw new Error("The JSON must be an object of modules.");
    var clean = {};
    MODULES.forEach(function (m) { clean[m] = Array.isArray(parsed[m]) ? parsed[m] : []; });
    save(clean);
    audit("import", "settings", "", "Imported data file");
    return true;
  }
  function resetDemo() { save(seed()); return true; }

  // Dashboard totals computed from the stored data
  function totals() {
    var d = load();
    var sum = function (arr, key) { return arr.reduce(function (a, r) { return a + (Number(r[key]) || 0); }, 0); };
    var paid = d.payments.filter(function (p) { return p.status === "paid"; });
    return {
      jobs: d.job_posts.length,
      openJobs: d.job_posts.filter(function (j) { return j.status === "open"; }).length,
      applications: d.applications.length,
      candidates: d.candidates.length,
      employers: d.employers.length,
      revenuePkr: sum(paid, "amount_pkr"),
      subscriptionsActive: d.subscriptions.filter(function (s) { return s.status === "active"; }).length,
      openReports: d.reports.filter(function (r) { return r.status === "open"; }).length,
      unreadContacts: d.contact_messages.filter(function (c) { return c.status === "new"; }).length
    };
  }

  global.JobDB = {
    MODULES: MODULES,
    NO_DELETE: NO_DELETE,
    list: list,
    get: get,
    create: create,
    update: update,
    remove: remove,
    cancel: cancel,
    exportJson: exportJson,
    importJson: importJson,
    resetDemo: resetDemo,
    totals: totals,
    currentUser: currentUser,
    audit: audit,
    nowIso: nowIso
  };
})(window);