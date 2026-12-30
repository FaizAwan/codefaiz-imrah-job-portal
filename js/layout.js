/* layout.js — shared public-site header and footer; highlights current page. */
(function () {
  "use strict";
  var links = [
    ["index.html", "Home"], ["about.html", "About"], ["features.html", "Features"],
    ["services.html", "Services"], ["pricing.html", "Pricing"], ["contact.html", "Contact Us"]
  ];
  var here = location.pathname.split("/").pop() || "index.html";
  var nav = links.map(function (l) {
    return '<li><a href="' + l[0] + '"' + (l[0] === here ? ' aria-current="page"' : "") + ">" + l[1] + "</a></li>";
  }).join("");
  var header = document.getElementById("siteHeader");
  if (header) {
    header.innerHTML = '<a class="skip-link" href="#main">Skip to content</a>' +
      '<div class="wrap"><a class="brand" href="index.html">Job Portal</a>' +
      '<nav aria-label="Main"><ul class="nav-links">' + nav + '<li><a href="login.html">Log in</a></li><li><a class="btn btn-sm" href="signup.html">Sign up</a></li></ul></nav></div>';
  }
  var footer = document.getElementById("siteFooter");
  if (footer) {
    footer.innerHTML = '<div class="wrap"><span>Job Portal demo. Front-end only, data stays in this browser.</span>' +
      '<nav aria-label="Footer"><a href="about.html">About</a> &middot; <a href="features.html">Features</a> &middot; <a href="contact.html">Contact</a></nav></div>';
  }
})();