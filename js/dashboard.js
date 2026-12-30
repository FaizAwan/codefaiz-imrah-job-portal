/* dashboard.js — totals and recent activity computed from stored data. */
(function () {
  "use strict";
  var DB = window.JobDB, A = window.App;
  var u = A.requireRole(["admin", "employer", "candidate"]);
  if (!u) return;
  A.mountShell("dashboard.html");
  document.getElementById("dynSlot").innerHTML = A.dynamicButtonHtml();
  document.getElementById("welcome").textContent = "Welcome, " + u.name + ".";

  var t = DB.totals();
  var cards = [
    { label: "Job posts", value: t.jobs },
    { label: "Open jobs", value: t.openJobs },
    { label: "Applications", value: t.applications },
    { label: "Candidates", value: t.candidates },
    { label: "Employers", value: t.employers },
    { label: "Revenue (paid)", value: A.fmtPkr(t.revenuePkr) },
    { label: "Active subscriptions", value: t.subscriptionsActive },
    { label: "Open reports", value: t.openReports }
  ];
  document.getElementById("stats").innerHTML = cards.map(function (c) {
    return '<div class="card stat"><span class="value">' + A.esc(c.value) + '</span><span class="label">' + A.esc(c.label) + "</span></div>";
  }).join("");

  // Recent applications, respecting employer scope
  var apps = A.scopedRows("applications").slice().sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; }).slice(0, 5);
  var box = document.getElementById("recent");
  if (!apps.length) {
    box.innerHTML = '<div class="empty"><h3>No applications yet</h3><p>New applications will appear here.</p></div>';
  } else {
    box.innerHTML = '<div class="table-wrap"><table><thead><tr><th scope="col">Job</th><th scope="col">Candidate</th><th scope="col">Status</th><th scope="col">Date</th></tr></thead><tbody>' +
      apps.map(function (a) {
        var j = DB.get("job_posts", a.job_id), c = DB.get("candidates", a.candidate_id);
        return "<tr><td>" + A.esc(j ? j.title : "-") + "</td><td>" + A.esc(c ? c.headline : "-") + '</td><td><span class="badge ' + A.statusClass(a.status) + '">' + A.esc(a.status) + "</span></td><td>" + A.fmtDate(a.created_at) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  // Role-specific quick actions
  var quick = { admin: [["module.html?m=job_posts", "Manage job posts"], ["module.html?m=payments", "Review payments"], ["reports.html", "Printable reports"]],
    employer: [["module.html?m=job_posts", "My job posts"], ["module.html?m=applications", "Applications to my jobs"], ["module.html?m=companies", "My company page"]],
    candidate: [["module.html?m=job_posts", "Browse open jobs"], ["module.html?m=applications", "My applications"], ["module.html?m=profiles", "Edit my profile"]] }[u.role];
  document.getElementById("quick").innerHTML = quick.map(function (q) { return '<a class="btn btn-secondary" href="' + q[0] + '">' + A.esc(q[1]) + "</a>"; }).join("");

  // Banner for "make it dynamic"
  document.getElementById("dynBanner").hidden = u.role !== "admin";
})();