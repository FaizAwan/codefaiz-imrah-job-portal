/* auth.js — DEMO login and signup. Stores only a role and name, never passwords. */
(function () {
  "use strict";
  var DB = window.JobDB;

  var DEMO = {
    admin: { id: "u1", name: "Admin User", email: "admin@demo.local", role: "admin" },
    employer: { id: "u2", name: "Ayesha Khan", email: "employer@demo.local", role: "employer" },
    candidate: { id: "u3", name: "Bilal Ahmed", email: "candidate@demo.local", role: "candidate" }
  };

  function startSession(user, dest) {
    localStorage.setItem("jobportal_session", JSON.stringify(user));
    location.href = dest || "dashboard.html";
  }

  var form = document.getElementById("loginForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var role = form.elements.role.value;
      var email = form.elements.email.value.trim();
      var err = document.getElementById("loginErr");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        err.hidden = false; err.textContent = "Enter a valid email address."; form.elements.email.focus(); return;
      }
      err.hidden = true;
      var user = Object.assign({}, DEMO[role], { email: email });
      startSession(user);
    });
    document.querySelectorAll("[data-demo]").forEach(function (b) {
      b.addEventListener("click", function () {
        var role = b.dataset.demo;
        startSession(DEMO[role]);
      });
    });
  }

  var signup = document.getElementById("signupForm");
  if (signup) {
    signup.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = signup.elements;
      var errs = {};
      if (!f.name.value.trim()) errs.name = "Please enter your name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) errs.email = "Enter a valid email.";
      if (!f.role.value) errs.role = "Choose a role.";
      if (f.plan && f.plan.value === "") errs.plan = "Choose a plan.";
      ["name", "email", "role", "plan"].forEach(function (k) {
        var e2 = document.getElementById("e_" + k);
        if (!e2) return;
        e2.hidden = !errs[k]; e2.textContent = errs[k] || "";
        if (f[k]) { if (errs[k]) f[k].setAttribute("aria-invalid", "true"); else f[k].removeAttribute("aria-invalid"); }
      });
      if (Object.keys(errs).length) { var first = Object.keys(errs)[0]; if (f[first]) f[first].focus(); return; }
      var user = { id: "demo-" + Date.now().toString(36), name: f.name.value.trim(), email: f.email.value.trim(), role: f.role.value };
      var ok = document.getElementById("signupOk");
      if (ok) { ok.hidden = false; ok.textContent = "Demo account created. Signing you in..."; }
      setTimeout(function () { startSession(user); }, 600);
    });
  }
})();