# Job Portal (front-end only)

Open index.html by double-clicking it. No server, no build step.

## Structure
- index.html, about.html, features.html, services.html, pricing.html, contact.html, signup.html, login.html: public site and demo auth.
- dashboard.html: totals, banner and quick actions.
- module.html?m=NAME: generic Create/Read/Update/Delete screen for every module.
- reports.html: printable reports.
- data.html: export and import of all data as JSON.
- dynamic.html: explains the move to Python and PostgreSQL.
- tenant.html, super-admin.html: SaaS demo panels.
- css/style.css: all colours and fonts as CSS variables.
- js/data.js: the only file that touches localStorage.
- js/modules.js: the 28 module definitions (fields, validation, columns).
- js/app.js: shared shell, role guard, CRUD engine, modals, toasts.

## Demo sign-in
Use the Login page quick buttons: Candidate, Employer, Admin. No password is needed.