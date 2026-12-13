document.addEventListener("DOMContentLoaded", () => {
  const footerYear = document.getElementById("footer-year");
  if (footerYear) footerYear.textContent = new Date().getFullYear();
});

/*=============== MOBILE NAVIGATION ===============*/
const navMenu = document.getElementById("nav-menu");
const navToggle = document.getElementById("nav-toggle");
const navLinks = document.querySelectorAll(".nav__link");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("show-menu");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    navToggle.innerHTML = isOpen
      ? '<i class="ri-close-line"></i>'
      : '<i class="ri-menu-4-line"></i>';
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("show-menu");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation");
      navToggle.innerHTML = '<i class="ri-menu-4-line"></i>';
    });
  });
}

/*=============== HEADER AND ACTIVE NAVIGATION ===============*/
const header = document.getElementById("header");
const scrollProgress = document.getElementById("scroll-progress");
const backToTop = document.getElementById("back-to-top");

const updateScrollState = () => {
  if (header) header.classList.toggle("scrolled", window.scrollY > 40);

  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0
    ? Math.max(0, Math.min(window.scrollY / scrollableHeight, 1))
    : 0;

  if (scrollProgress) scrollProgress.style.transform = `scaleX(${progress})`;
  if (backToTop) backToTop.classList.toggle("is-visible", window.scrollY > 500);
};

window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("resize", updateScrollState);
updateScrollState();

if (backToTop) {
  backToTop.addEventListener("click", () => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
    window.scrollTo({ top: 0, behavior });
  });
}

const sections = document.querySelectorAll("section[id]");
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });

  sections.forEach((section) => sectionObserver.observe(section));
}

/*=============== SCROLL REVEALS ===============*/
const revealTargets = document.querySelectorAll([
  ".about__container",
  ".tools__header",
  ".tool-card",
  ".projects__header",
  ".project__card",
  ".experience__title",
  ".experience__item",
  ".services__title",
  ".service__card",
  ".approach__intro",
  ".approach__step",
  ".contact__title",
  ".contact__subtitle",
  ".contact__info",
  ".contact__form",
  ".footer__container",
].join(", "));
const staggeredRevealSelector = ".tool-card, .project__card, .experience__item, .service__card, .approach__step";

if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-revealed", entry.isIntersecting);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  revealTargets.forEach((target) => {
    if (target.matches(staggeredRevealSelector) && target.parentElement) {
      const siblings = Array.from(target.parentElement.children)
        .filter((sibling) => sibling.matches(staggeredRevealSelector));
      const delay = Math.min(siblings.indexOf(target), 5) * 75;
      target.style.setProperty("--reveal-delay", `${delay}ms`);
    }

    target.classList.add("scroll-reveal");
    revealObserver.observe(target);
  });
}

/*=============== PROJECT DETAILS ===============*/
const projectsWrapper = document.querySelector(".projects__wrapper");
const projectDialog = document.getElementById("project-dialog");
const projectDialogImage = document.getElementById("project-dialog-image");
const projectDialogTitle = document.getElementById("project-dialog-title");
const projectDialogDescription = document.getElementById("project-dialog-description");
const projectDialogTools = document.getElementById("project-dialog-tools");
const projectDialogClose = projectDialog?.querySelector(".project-dialog__close");

if (
  projectsWrapper &&
  projectDialog instanceof HTMLDialogElement &&
  projectDialogImage instanceof HTMLImageElement &&
  projectDialogTitle &&
  projectDialogDescription &&
  projectDialogTools &&
  projectDialogClose
) {
  const openProjectDetails = (card) => {
    const image = card.querySelector(".project__img");
    const title = card.querySelector(".project__title");
    const description = card.querySelector(".project__description");

    if (!image || !title || !description) return;

    projectDialogImage.src = image.src;
    projectDialogImage.alt = image.alt;
    projectDialogTitle.textContent = title.textContent.trim();
    projectDialogDescription.textContent = description.textContent.trim();
    projectDialogTools.replaceChildren();

    card.querySelectorAll(".project__tech .tech__tag").forEach((tag) => {
      const tool = document.createElement("span");
      tool.className = "tech__tag";
      tool.textContent = tag.textContent.trim();
      projectDialogTools.append(tool);
    });

    projectDialog.showModal();
  };

  projectsWrapper.querySelectorAll(".project__card").forEach((card) => {
    const title = card.querySelector(".project__title");
    if (!title) return;

    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", `View details for ${title.textContent.trim()}`);

    card.addEventListener("click", () => openProjectDetails(card));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openProjectDetails(card);
      }
    });
  });

  projectDialogClose.addEventListener("click", () => projectDialog.close());
  projectDialog.addEventListener("click", (event) => {
    if (event.target === projectDialog) projectDialog.close();
  });
}

/*=============== CONTACT FORM ===============*/
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const subject = String(formData.get("subject") || "Portfolio inquiry").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) {
      if (formStatus) formStatus.textContent = "Please complete your name, email, and message.";
      return;
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    formData.set("_subject", `Portfolio inquiry: ${subject}`);
    formData.set("_replyto", email);

    if (submitButton) submitButton.disabled = true;
    if (formStatus) formStatus.textContent = "Sending your message...";

    try {
      const response = await fetch("https://formsubmit.co/ajax/henryjamessalar@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(Object.fromEntries(formData.entries())),
      });
      const result = await response.json();

      if (!response.ok || (result.success !== "true" && result.success !== true)) {
        throw new Error("The email service could not accept this message.");
      }

      contactForm.reset();
      if (formStatus) formStatus.textContent = "Thanks! Your message has been sent. I’ll be in touch soon.";
    } catch (error) {
      console.error("Contact form submission failed:", error);
      if (formStatus) {
        formStatus.textContent = "Your message could not be sent. Please email henryjamessalar@gmail.com directly.";
      }
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}