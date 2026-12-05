// 1. Put the current year in the footer, so it never goes out of date.
document.getElementById("year").textContent = new Date().getFullYear();

// Does the visitor prefer less motion? (a setting in Windows / Mac / phones)
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 2. Phone menu: clicking ☰ shows or hides the navigation links.
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", function () {
  // toggle() adds the class "open" if it's missing, or removes it if it's there
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", isOpen);
});

// Close the phone menu after a link is clicked.
navLinks.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", false);
  });
});

// 3. Typing effect: type a phrase, pause, delete it, then type the next one.
const typed = document.querySelector(".typed");
const words = typed.dataset.words.split("|");   // turn "a|b|c" into ["a", "b", "c"]

if (!reduceMotion) {
  let wordIndex = 0;   // which phrase we're on
  let charIndex = 0;   // how many letters are showing
  let deleting = false;

  function typeStep() {
    const word = words[wordIndex];
    charIndex += deleting ? -1 : 1;
    typed.textContent = word.slice(0, charIndex);

    let delay = deleting ? 40 : 80;   // deleting is faster than typing

    if (!deleting && charIndex === word.length) {
      deleting = true;
      delay = 1800;                   // pause on the full phrase
    } else if (deleting && charIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;   // % loops back to 0 at the end
      delay = 400;
    }
    setTimeout(typeStep, delay);
  }

  typed.textContent = "";
  setTimeout(typeStep, 900);   // start after the hero has faded in
}

// 4. Scroll reveal: fade sections and cards in as they scroll into view.
//    We add the "reveal" class here (not in the HTML), so if JavaScript
//    fails to load, everything is still visible.
const revealItems = document.querySelectorAll(".section h2, .section > p, .card, .skill-group, .contact-list");

if (!reduceMotion && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);   // only animate once
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach(function (item, i) {
    item.classList.add("reveal");
    // cards that sit side by side appear one after another
    item.style.transitionDelay = (i % 3) * 0.1 + "s";
    observer.observe(item);
  });
}

// 5. Highlight the nav link of the section currently on screen.
// (the hero section has no id, so when it's on screen no link is highlighted)
const sections = document.querySelectorAll("main section");

const navObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      navLinks.querySelectorAll("a").forEach(function (a) {
        a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
      });
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });   // "on screen" = crossing the middle of the window

sections.forEach(function (s) { navObserver.observe(s); });

// 6. Scroll progress bar: its width shows how far down the page you are.
const progressBar = document.querySelector(".progress-bar");

window.addEventListener("scroll", function () {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = (window.scrollY / scrollable) * 100 + "%";
});

// 7. Card glow: tell each card where the mouse is, so the CSS glow follows it.
document.querySelectorAll(".card, .skill-group").forEach(function (card) {
  card.addEventListener("mousemove", function (e) {
    const box = card.getBoundingClientRect();
    card.style.setProperty("--x", e.clientX - box.left + "px");
    card.style.setProperty("--y", e.clientY - box.top + "px");
  });
});
