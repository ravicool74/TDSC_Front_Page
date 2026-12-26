(() => {
  "use strict";

  // 1. Interactive 3D Logo Coin Spin Boost on Click
  function initLogoAnimation() {
    const logoBox = document.getElementById("logoBox");
    if (!logoBox) return;

    let spinTimeout = null;
    logoBox.addEventListener("click", () => {
      logoBox.classList.remove("is-spinning");
      void logoBox.offsetWidth; // trigger reflow to restart fast spin
      logoBox.classList.add("is-spinning");
      clearTimeout(spinTimeout);
      spinTimeout = setTimeout(() => {
        logoBox.classList.remove("is-spinning");
      }, 950);
    });
  }

  // 2. Toast helper
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 3600);
  }

  // 3. Mobile navigation drawer
  function initMobileNav() {
    const menuBtn = document.getElementById("mobileMenuBtn");
    const mobileNav = document.getElementById("mobileNav");
    if (!menuBtn || !mobileNav) return;

    const toggleMenu = (open) => {
      const next = typeof open === "boolean" ? open : mobileNav.hidden;
      mobileNav.hidden = !next;
      menuBtn.setAttribute("aria-expanded", String(next));
    };

    menuBtn.addEventListener("click", () => toggleMenu());
    mobileNav.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => toggleMenu(false));
    });
  }

  // 4. Active Nav Highlight & Scroll Reveal
  function initScrollEffects() {
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    const navLinks = document.querySelectorAll(".desktop-nav .nav-link");
    const sections = ["home", "services", "about", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    function updateActiveNav() {
      const scrollPos = window.scrollY + 140;
      let currentId = "home";
      for (const sec of sections) {
        if (sec.offsetTop <= scrollPos) {
          currentId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.dataset.section === currentId);
      });
    }

    window.addEventListener("scroll", updateActiveNav, { passive: true });
    updateActiveNav();
  }

  // 5. Generic Modal Management
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = true;
    const anyOpen = document.querySelector(".modal-backdrop:not([hidden])");
    if (!anyOpen) {
      document.body.style.overflow = "";
    }
  }

  function initModals() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (event) => {
        if (event.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not([hidden])").forEach((m) => closeModal(m.id));
      }
    });
  }

  // 6. Public Service Inquiry Modal (connected to live TDSC OMS Public Inquiries API)
  const OMS_INQUIRY_ENDPOINT = "https://tdsc-oms-backend.onrender.com/api/public/inquiries";

  function initServiceModal() {
    const selectEl = document.getElementById("selectedService");
    const formEl = document.getElementById("serviceForm");
    const errorEl = document.getElementById("serviceFormError");
    const submitBtn = document.getElementById("serviceSubmitBtn");
    const successBox = document.getElementById("serviceSuccessBox");
    const successText = document.getElementById("serviceSuccessText");
    const summaryCard = document.getElementById("inquirySummaryCard");
    const whatsappBtn = document.getElementById("inquiryWhatsappBtn");
    const titleEl = document.getElementById("serviceModalTitle");
    const dscShortcutEl = document.getElementById("dscFormShortcut");

    function updateDscShortcut(serviceName) {
      if (!dscShortcutEl) return;
      dscShortcutEl.hidden = serviceName !== "Digital Signature Certificates";
    }

    selectEl?.addEventListener("change", () => {
      updateDscShortcut(selectEl.value);
    });

    function renderSummary(refId, payload) {
      if (!summaryCard) return;
      summaryCard.replaceChildren();
      const rows = [
        ["Reference ID", refId],
        ["Service", payload.service],
        ["Name", payload.name],
        ["Phone", payload.phone],
        ["Email", payload.email]
      ];
      if (payload.firm) rows.push(["Firm / Business", payload.firm]);

      rows.forEach(([label, val]) => {
        const row = document.createElement("div");
        row.className = "inquiry-summary-row";
        const labelSpan = document.createElement("span");
        labelSpan.textContent = label;
        const valStrong = document.createElement("strong");
        valStrong.textContent = val;
        row.append(labelSpan, valStrong);
        summaryCard.appendChild(row);
      });
    }

    document.querySelectorAll("[data-open-service]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const serviceName = trigger.dataset.openService || "General Service Inquiry";
        if (selectEl) {
          const exists = Array.from(selectEl.options).some((opt) => opt.value === serviceName);
          if (exists) selectEl.value = serviceName;
        }
        if (titleEl) {
          titleEl.textContent = serviceName;
        }
        if (formEl && successBox && errorEl) {
          formEl.reset();
          if (selectEl) selectEl.value = serviceName;
          updateDscShortcut(serviceName);
          formEl.hidden = false;
          successBox.hidden = true;
          errorEl.hidden = true;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Submit Public Inquiry";
          }
        }
        openModal("serviceModal");
      });
    });

    formEl?.addEventListener("submit", async (event) => {
      event.preventDefault();

      const firmVal = (document.getElementById("firmName")?.value || "").trim();
      const notesVal = (document.getElementById("applicantNotes")?.value || "").trim();

      const payload = {
        service: (selectEl?.value || "General Service Inquiry").trim(),
        name: (document.getElementById("applicantName")?.value || "").trim(),
        phone: (document.getElementById("applicantPhone")?.value || "").trim(),
        email: (document.getElementById("applicantEmail")?.value || "").trim(),
        source: "website"
      };
      if (firmVal) payload.firm = firmVal;
      if (notesVal) payload.notes = notesVal;

      const digitsOnly = payload.phone.replace(/\D/g, "");
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (payload.name.length < 2) {
        errorEl.textContent = "Please enter your full name (at least 2 characters).";
        errorEl.hidden = false;
        return;
      }
      if (digitsOnly.length < 10 || digitsOnly.length > 15) {
        errorEl.textContent = "Please enter a valid 10 to 15 digit mobile / WhatsApp number.";
        errorEl.hidden = false;
        return;
      }
      if (!emailRegex.test(payload.email)) {
        errorEl.textContent = "Please enter a valid email address.";
        errorEl.hidden = false;
        return;
      }

      errorEl.hidden = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting to TDSC OMS...";
      }

      let refId = `INQ-${Date.now().toString().slice(-6)}`;
      let confirmationMessage = `Thank you, ${payload.name}! Your inquiry for "${payload.service}" has been submitted to our Public Inquiry team. For immediate support, call +91 9771054375.`;

      try {
        const response = await fetch(OMS_INQUIRY_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || data.error || "Unable to submit inquiry. Please try again.");
        }
        const remoteId = data.inquiryId || data.id || data.inquiry?.id;
        if (remoteId) refId = String(remoteId);
        if (data.message) confirmationMessage = data.message;
      } catch (err) {
        errorEl.textContent = err.message || "Unable to reach TDSC OMS server. Please check your connection and try again.";
        errorEl.hidden = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Submit Public Inquiry";
        }
        return;
      }

      if (whatsappBtn) {
        const waLines = [
          `Hello TDSC Team,`,
          `Reference: ${refId}`,
          `Service: ${payload.service}`,
          `Name: ${payload.name}`,
          `Phone: ${payload.phone}`,
          `Email: ${payload.email}`
        ];
        if (payload.firm) waLines.push(`Firm: ${payload.firm}`);
        if (payload.notes) waLines.push(`Notes: ${payload.notes}`);
        whatsappBtn.href = `https://wa.me/919771054375?text=${encodeURIComponent(waLines.join("\n"))}`;
      }

      renderSummary(refId, payload);
      formEl.hidden = true;
      successText.textContent = confirmationMessage;
      successBox.hidden = false;
      showToast(`Inquiry recorded (${refId})`);

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Public Inquiry";
      }
    });
  }

  // 7. Login / Register Modal
  function initAuthModal() {
    const authButtons = [
      document.getElementById("openAuthBtn"),
      document.getElementById("openAuthMobileBtn")
    ];
    const tabs = document.querySelectorAll("[data-auth-tab]");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const loginError = document.getElementById("loginFormError");
    const registerError = document.getElementById("registerFormError");

    function switchTab(target) {
      tabs.forEach((tab) => {
        const isActive = tab.dataset.authTab === target;
        tab.classList.toggle("active", isActive);
        tab.setAttribute("aria-selected", String(isActive));
      });
      if (loginForm && registerForm) {
        loginForm.hidden = target !== "login";
        registerForm.hidden = target !== "register";
      }
      if (loginError) loginError.hidden = true;
      if (registerError) registerError.hidden = true;
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => switchTab(tab.dataset.authTab));
    });

    authButtons.forEach((btn) => {
      btn?.addEventListener("click", () => {
        switchTab("login");
        openModal("authModal");
      });
    });

    loginForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const id = document.getElementById("loginEmail")?.value.trim();
      const pass = document.getElementById("loginPassword")?.value.trim();
      if (!id || !pass) {
        loginError.textContent = "Please enter both your email/mobile and password.";
        loginError.hidden = false;
        return;
      }
      loginError.hidden = true;
      loginForm.reset();
      closeModal("authModal");
      showToast("Signed in (frontend preview mode)");
    });

    registerForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("regName")?.value.trim();
      const email = document.getElementById("regEmail")?.value.trim();
      const phone = document.getElementById("regPhone")?.value.trim();
      const pass = document.getElementById("regPassword")?.value.trim();

      if (!name || !email || !email.includes("@") || !phone || pass.length < 6) {
        registerError.textContent = "Please complete all fields with a valid email and 6+ character password.";
        registerError.hidden = false;
        return;
      }
      registerError.hidden = true;
      registerForm.reset();
      closeModal("authModal");
      showToast(`Account created for ${name} (frontend preview mode)`);
    });
  }

  // 8. Legal Info Modal
  function initLegalModal() {
    const titleEl = document.getElementById("legalModalTitle");
    const bodyEl = document.getElementById("legalModalBody");

    const content = {
      privacy: {
        title: "Privacy Policy",
        html: "<p>This is a frontend-only template for Triveni DSC &amp; eTender Services.</p><p>No personal data entered in these preview forms is transmitted to a remote server or stored permanently.</p>"
      },
      terms: {
        title: "Terms of Service",
        html: "<p>All digital signature, GST, ISO, company formation, and e-tender registration services are subject to government authority verification and applicable documentation requirements.</p><p>Contact tdsc@tdscetender.com for official terms.</p>"
      }
    };

    document.querySelectorAll("[data-open-legal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.openLegal;
        const data = content[key];
        if (!data || !titleEl || !bodyEl) return;
        titleEl.textContent = data.title;
        bodyEl.innerHTML = data.html;
        openModal("legalModal");
      });
    });
  }

  // 9. OMS Portal Launcher for Employee Login & Contractor Portal (keeps raw URL hidden from UI)
  function initOmsPortals() {
    const portalUrl = "https://tdsc-oms-web.onrender.com/login";
    document.querySelectorAll("[data-oms-portal]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        closeModal("authModal");
        const portalWin = window.open(
          portalUrl,
          "tdscOmsPortalWindow",
          "width=1120,height=760,resizable=yes,scrollbars=yes"
        );
        if (portalWin) {
          portalWin.opener = null;
          portalWin.focus?.();
        } else {
          window.open(portalUrl, "_blank", "noopener,noreferrer");
        }
      });
    });
  }

  // 10. Download Dropdown Menu
  function initDownloadMenu() {
    const wrap = document.getElementById("downloadMenuWrap");
    const btn = document.getElementById("downloadMenuBtn");
    const menu = document.getElementById("downloadDropdown");
    if (!wrap || !btn || !menu) return;

    const setOpen = (open) => {
      menu.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    };

    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      setOpen(menu.hidden);
    });

    document.addEventListener("click", (event) => {
      if (!wrap.contains(event.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initLogoAnimation();
    initMobileNav();
    initScrollEffects();
    initModals();
    initServiceModal();
    initAuthModal();
    initLegalModal();
    initOmsPortals();
    initDownloadMenu();
  });
})();
