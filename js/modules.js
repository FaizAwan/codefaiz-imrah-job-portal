/*
  modules.js — definitions for all 28 modules. The generic CRUD engine in app.js
  builds the list, search, filter, sort, pagination, detail, create, edit and delete
  screens from these definitions. Add a field here and it appears everywhere.
*/
(function (global) {
  "use strict";

  var STATUS_OPTS = ["active", "inactive"];
  var DRAFT_OPTS = ["draft", "open", "closed"];

  var MODULES = {
    // ----- Candidates & profiles -----
    candidates: {
      group: "People", label: "Candidates", singular: "Candidate",
      listCols: ["headline", "city", "phone", "status"],
      titleField: "headline",
      fields: [
        { name: "user_id", label: "Linked user", type: "ref", ref: "users", required: true, refLabel: "name" },
        { name: "headline", label: "Headline", required: true, max: 120 },
        { name: "city", label: "City", required: true },
        { name: "phone", label: "Phone", required: true, pattern: /^[+0-9 ()-]{7,20}$/, hint: "e.g. +92 300 1234567" },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTS, required: true }
      ]
    },
    profiles: {
      group: "People", label: "Profiles", singular: "Profile",
      listCols: ["candidate_id", "experience_years", "education"],
      titleField: "summary",
      fields: [
        { name: "candidate_id", label: "Candidate", type: "ref", ref: "candidates", required: true, refLabel: "headline" },
        { name: "summary", label: "Summary", type: "textarea", required: true, max: 600 },
        { name: "experience_years", label: "Years of experience", type: "number", required: true, min: 0, max: 60 },
        { name: "education", label: "Education", required: true }
      ]
    },
    cvs: {
      group: "People", label: "CVs", singular: "CV",
      listCols: ["file_name", "size_kb", "is_default"],
      titleField: "file_name",
      fields: [
        { name: "candidate_id", label: "Candidate", type: "ref", ref: "candidates", required: true, refLabel: "headline" },
        { name: "file_name", label: "File name", required: true, pattern: /\.(pdf|doc|docx)$/i, hint: "Must end in .pdf, .doc or .docx" },
        { name: "size_kb", label: "Size (KB)", type: "number", required: true, min: 1, max: 5120 },
        { name: "is_default", label: "Default CV", type: "checkbox" }
      ]
    },
    skills: {
      group: "People", label: "Skills", singular: "Skill",
      listCols: ["name", "category"],
      titleField: "name",
      fields: [
        { name: "name", label: "Skill name", required: true, max: 60 },
        { name: "category", label: "Category", type: "ref", ref: "categories", required: true, refLabel: "name" }
      ]
    },
    users: {
      group: "Administration", label: "Users & roles", singular: "User",
      listCols: ["name", "email", "role", "status"],
      titleField: "name",
      fields: [
        { name: "name", label: "Full name", required: true, max: 80 },
        { name: "email", label: "Email", type: "email", required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
        { name: "role", label: "Role", type: "select", options: ["admin", "employer", "candidate"], required: true },
        { name: "tenant_id", label: "Tenant", type: "ref", ref: "tenants", required: true, refLabel: "name" },
        { name: "status", label: "Status", type: "select", options: ["active", "suspended"], required: true }
      ]
    },
    employers: {
      group: "Employers", label: "Employers", singular: "Employer",
      listCols: ["title", "phone", "status"],
      titleField: "title",
      fields: [
        { name: "user_id", label: "Linked user", type: "ref", ref: "users", required: true, refLabel: "name" },
        { name: "company_id", label: "Company", type: "ref", ref: "companies", required: true, refLabel: "name" },
        { name: "title", label: "Job title at company", required: true },
        { name: "phone", label: "Phone", required: true, pattern: /^[+0-9 ()-]{7,20}$/ },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTS, required: true }
      ]
    },
    companies: {
      group: "Employers", label: "Company pages", singular: "Company",
      listCols: ["name", "industry", "city", "website"],
      titleField: "name",
      fields: [
        { name: "name", label: "Company name", required: true, max: 100 },
        { name: "industry", label: "Industry", required: true },
        { name: "city", label: "City", required: true },
        { name: "website", label: "Website", type: "url", required: false, pattern: /^https?:\/\/.+/, hint: "Starts with http:// or https://" },
        { name: "owner_id", label: "Owner", type: "ref", ref: "users", required: true, refLabel: "name" },
        { name: "tenant_id", label: "Tenant", type: "ref", ref: "tenants", required: true, refLabel: "name" }
      ]
    },
    branches: {
      group: "Employers", label: "Branches", singular: "Branch",
      listCols: ["name", "city", "address", "status"],
      titleField: "name",
      fields: [
        { name: "company_id", label: "Company", type: "ref", ref: "companies", required: true, refLabel: "name" },
        { name: "name", label: "Branch name", required: true },
        { name: "city", label: "City", required: true },
        { name: "address", label: "Address", type: "textarea", required: true },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTS, required: true }
      ]
    },
    // ----- Jobs -----
    categories: {
      group: "Jobs", label: "Categories", singular: "Category",
      listCols: ["name", "status"],
      titleField: "name",
      fields: [
        { name: "name", label: "Category name", required: true, max: 60 },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTS, required: true }
      ]
    },
    job_posts: {
      group: "Jobs", label: "Job posts", singular: "Job post",
      listCols: ["title", "company_id", "city", "salary_pkr", "status"],
      titleField: "title",
      fields: [
        { name: "title", label: "Job title", required: true, max: 120 },
        { name: "company_id", label: "Company", type: "ref", ref: "companies", required: true, refLabel: "name" },
        { name: "category", label: "Category", type: "ref", ref: "categories", required: true, refLabel: "name" },
        { name: "city", label: "City", required: true },
        { name: "type", label: "Job type", type: "select", options: ["Full-time", "Part-time", "Contract", "Internship"], required: true },
        { name: "salary_pkr", label: "Monthly salary (PKR)", type: "number", required: true, min: 0, max: 10000000 },
        { name: "description", label: "Description", type: "textarea", required: true, max: 2000 },
        { name: "status", label: "Status", type: "select", options: DRAFT_OPTS, required: true, hint: "Only 'open' jobs show to candidates" },
        { name: "posted_by", label: "Posted by", type: "ref", ref: "users", required: true, refLabel: "name", ownerField: true }
      ]
    },
    job_packages: {
      group: "Jobs", label: "Job packages", singular: "Job package",
      listCols: ["name", "price_pkr", "duration_days", "status"],
      titleField: "name",
      fields: [
        { name: "name", label: "Package name", required: true },
        { name: "price_pkr", label: "Price (PKR)", type: "number", required: true, min: 0 },
        { name: "duration_days", label: "Duration (days)", type: "number", required: true, min: 1, max: 365 },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTS, required: true }
      ]
    },
    applications: {
      group: "Hiring", label: "Applications", singular: "Application",
      listCols: ["job_id", "candidate_id", "status", "created_at"],
      titleField: "status",
      fields: [
        { name: "job_id", label: "Job", type: "ref", ref: "job_posts", required: true, refLabel: "title" },
        { name: "candidate_id", label: "Candidate", type: "ref", ref: "candidates", required: true, refLabel: "headline" },
        { name: "status", label: "Status", type: "select", options: ["applied", "shortlisted", "interview", "offered", "rejected"], required: true },
        { name: "cover_note", label: "Cover note", type: "textarea", max: 800 }
      ]
    },
    screening_questions: {
      group: "Hiring", label: "Screening questions", singular: "Screening question",
      listCols: ["job_id", "question", "answer_type", "required"],
      titleField: "question",
      fields: [
        { name: "job_id", label: "Job", type: "ref", ref: "job_posts", required: true, refLabel: "title" },
        { name: "question", label: "Question", required: true, max: 200 },
        { name: "answer_type", label: "Answer type", type: "select", options: ["yes/no", "text", "number"], required: true },
        { name: "required", label: "Required", type: "checkbox" }
      ]
    },
    shortlists: {
      group: "Hiring", label: "Shortlists", singular: "Shortlist",
      listCols: ["job_id", "application_id", "note"],
      titleField: "note",
      fields: [
        { name: "job_id", label: "Job", type: "ref", ref: "job_posts", required: true, refLabel: "title" },
        { name: "application_id", label: "Application", type: "ref", ref: "applications", required: true, refLabel: "status" },
        { name: "note", label: "Note", type: "textarea", max: 400 }
      ]
    },
    interviews: {
      group: "Hiring", label: "Interviews", singular: "Interview",
      listCols: ["application_id", "scheduled_at", "mode", "status"],
      titleField: "mode",
      fields: [
        { name: "application_id", label: "Application", type: "ref", ref: "applications", required: true, refLabel: "status" },
        { name: "scheduled_at", label: "Date & time", type: "datetime-local", required: true },
        { name: "mode", label: "Mode", type: "select", options: ["Online", "On-site", "Phone"], required: true },
        { name: "status", label: "Status", type: "select", options: ["scheduled", "completed", "cancelled"], required: true }
      ]
    },
    offers: {
      group: "Hiring", label: "Offers", singular: "Offer",
      listCols: ["application_id", "salary_pkr", "start_date", "status"],
      titleField: "status",
      fields: [
        { name: "application_id", label: "Application", type: "ref", ref: "applications", required: true, refLabel: "status" },
        { name: "salary_pkr", label: "Offered salary (PKR)", type: "number", required: true, min: 0 },
        { name: "start_date", label: "Start date", type: "date", required: true },
        { name: "status", label: "Status", type: "select", options: ["pending", "accepted", "declined"], required: true }
      ]
    },
    saved_jobs: {
      group: "Candidates", label: "Saved jobs", singular: "Saved job",
      listCols: ["candidate_id", "job_id"],
      titleField: "job_id",
      fields: [
        { name: "candidate_id", label: "Candidate", type: "ref", ref: "candidates", required: true, refLabel: "headline" },
        { name: "job_id", label: "Job", type: "ref", ref: "job_posts", required: true, refLabel: "title" }
      ]
    },
    job_alerts: {
      group: "Candidates", label: "Job alerts", singular: "Job alert",
      listCols: ["candidate_id", "keyword", "city", "frequency", "status"],
      titleField: "keyword",
      fields: [
        { name: "candidate_id", label: "Candidate", type: "ref", ref: "candidates", required: true, refLabel: "headline" },
        { name: "keyword", label: "Keyword", required: true },
        { name: "city", label: "City", required: false },
        { name: "frequency", label: "Frequency", type: "select", options: ["daily", "weekly"], required: true },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTS, required: true }
      ]
    },
    messages: {
      group: "Communication", label: "Messages", singular: "Message",
      listCols: ["subject", "from_user", "to_user", "status"],
      titleField: "subject",
      fields: [
        { name: "from_user", label: "From", type: "ref", ref: "users", required: true, refLabel: "name" },
        { name: "to_user", label: "To", type: "ref", ref: "users", required: true, refLabel: "name" },
        { name: "subject", label: "Subject", required: true, max: 120 },
        { name: "body", label: "Message", type: "textarea", required: true, max: 2000 },
        { name: "status", label: "Status", type: "select", options: ["unread", "read"], required: true }
      ]
    },
    notifications: {
      group: "Communication", label: "Notifications", singular: "Notification",
      listCols: ["user_id", "title", "read"],
      titleField: "title",
      fields: [
        { name: "user_id", label: "Recipient", type: "ref", ref: "users", required: true, refLabel: "name" },
        { name: "title", label: "Title", required: true, max: 120 },
        { name: "body", label: "Body", type: "textarea", required: true, max: 500 },
        { name: "read", label: "Read", type: "checkbox" }
      ]
    },
    contact_messages: {
      group: "Communication", label: "Contact messages", singular: "Contact message",
      listCols: ["name", "email", "subject", "status"],
      titleField: "subject",
      fields: [
        { name: "name", label: "Name", required: true },
        { name: "email", label: "Email", type: "email", required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
        { name: "subject", label: "Subject", required: true },
        { name: "message", label: "Message", type: "textarea", required: true, max: 1000 },
        { name: "status", label: "Status", type: "select", options: ["new", "replied", "closed"], required: true }
      ]
    },
    // ----- Finance (no delete: cancel/reverse with reason) -----
    payments: {
      group: "Finance", label: "Payments", singular: "Payment", noDelete: true,
      listCols: ["user_id", "amount_pkr", "method", "reference", "status"],
      titleField: "reference",
      fields: [
        { name: "user_id", label: "Payer", type: "ref", ref: "users", required: true, refLabel: "name" },
        { name: "package_id", label: "Package", type: "ref", ref: "job_packages", required: true, refLabel: "name" },
        { name: "amount_pkr", label: "Amount (PKR)", type: "number", required: true, min: 0 },
        { name: "method", label: "Method", type: "select", options: ["Bank transfer", "Card (demo)", "Cash"], required: true },
        { name: "reference", label: "Reference", required: true, pattern: /^[A-Za-z0-9-]{4,30}$/, hint: "Letters, numbers, dash" },
        { name: "status", label: "Status", type: "select", options: ["paid", "pending", "cancelled", "reversed"], required: true }
      ]
    },
    subscriptions: {
      group: "SaaS", label: "Subscriptions", singular: "Subscription", noDelete: true,
      listCols: ["tenant_id", "plan_id", "status", "ends_at"],
      titleField: "status",
      fields: [
        { name: "tenant_id", label: "Tenant", type: "ref", ref: "tenants", required: true, refLabel: "name" },
        { name: "plan_id", label: "Plan", type: "ref", ref: "plans", required: true, refLabel: "name" },
        { name: "status", label: "Status", type: "select", options: ["active", "trial", "cancelled"], required: true },
        { name: "started_at", label: "Started", type: "datetime-local", required: true },
        { name: "ends_at", label: "Ends on", type: "date", required: true }
      ]
    },
    subscription_payments: {
      group: "SaaS", label: "Subscription payments", singular: "Subscription payment", noDelete: true,
      listCols: ["subscription_id", "amount_pkr", "reference", "status"],
      titleField: "reference",
      fields: [
        { name: "subscription_id", label: "Subscription", type: "ref", ref: "subscriptions", required: true, refLabel: "status" },
        { name: "amount_pkr", label: "Amount (PKR)", type: "number", required: true, min: 0 },
        { name: "method", label: "Method", type: "select", options: ["Card (demo)", "Bank transfer"], required: true },
        { name: "reference", label: "Reference", required: true, pattern: /^[A-Za-z0-9-]{4,30}$/ },
        { name: "status", label: "Status", type: "select", options: ["paid", "pending", "cancelled", "reversed"], required: true }
      ]
    },
    plans: {
      group: "SaaS", label: "Plans", singular: "Plan",
      listCols: ["name", "price_pkr", "interval", "max_jobs", "status"],
      titleField: "name",
      fields: [
        { name: "name", label: "Plan name", required: true },
        { name: "price_pkr", label: "Price (PKR)", type: "number", required: true, min: 0 },
        { name: "interval", label: "Billing interval", type: "select", options: ["month", "year"], required: true },
        { name: "max_jobs", label: "Max open jobs", type: "number", required: true, min: 1 },
        { name: "status", label: "Status", type: "select", options: STATUS_OPTS, required: true }
      ]
    },
    tenants: {
      group: "SaaS", label: "Tenants", singular: "Tenant",
      listCols: ["name", "slug", "status"],
      titleField: "name",
      fields: [
        { name: "name", label: "Tenant name", required: true },
        { name: "slug", label: "Slug", required: true, pattern: /^[a-z0-9-]{3,40}$/, hint: "lowercase letters, numbers, dashes" },
        { name: "status", label: "Status", type: "select", options: ["active", "suspended"], required: true }
      ]
    },
    // ----- Admin, settings, reports, logs -----
    reports: {
      group: "Moderation", label: "Reports & moderation", singular: "Report",
      listCols: ["job_id", "reason", "status"],
      titleField: "reason",
      fields: [
        { name: "job_id", label: "Job", type: "ref", ref: "job_posts", required: true, refLabel: "title" },
        { name: "reason", label: "Reason", type: "textarea", required: true, max: 400 },
        { name: "status", label: "Status", type: "select", options: ["open", "resolved", "dismissed"], required: true }
      ]
    },
    settings: {
      group: "Administration", label: "Settings", singular: "Setting",
      listCols: ["key", "value"],
      titleField: "key",
      fields: [
        { name: "key", label: "Key", required: true, pattern: /^[a-z_]{3,40}$/, hint: "lowercase letters and underscores" },
        { name: "value", label: "Value", required: true, max: 200 }
      ]
    },
    audit_log: {
      group: "Administration", label: "Audit log", singular: "Audit entry",
      listCols: ["created_at", "actor", "action", "module", "summary"],
      titleField: "summary",
      readOnly: true,
      fields: []
    }
  };

  global.MODULE_DEFS = MODULES;
})(window);