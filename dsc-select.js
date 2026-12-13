(() => {
  "use strict";

  const BASE_CERT_PRICES_NO_GST = {
    "Signing": 1253,
    "Encryption": 1253,
    "Signing & Encryption": 1508,
    "Document Signer": 2500,
    "eSign": 950,
    "DGFT": 2100
  };

  const VALIDITY_MULT = {
    "1 Year": 0.78,
    "2 Years": 1,
    "3 Years": 1.34
  };

  const TOKEN_PRICES = {
    "Not Required": 0,
    "Crypto Token": 400
  };

  const ASSISTED_PRICES = {
    "Not Required": 0,
    "Mini Assisted Services": 250,
    "Assisted Service": 500,
    "Pro Assisted Service": 800,
    "Pro Plus Assisted service": 1200
  };

  function toggleOption(selectEl, textMatch, visible) {
    if (!selectEl) return;
    Array.from(selectEl.options).forEach((opt) => {
      if (opt.text.trim() === textMatch || opt.value === textMatch) {
        opt.hidden = !visible;
        opt.disabled = !visible;
      }
    });
  }

  function initDscSelector() {
    const form = document.getElementById("dscSelectorForm");
    if (!form) return;

    const userTypeEl = document.getElementById("kycUserType");
    const classEl = document.getElementById("selectClassType");
    const certTypeEl = document.getElementById("selectCertType");
    const validityEl = document.getElementById("selectValidity");
    const tokenEl = document.getElementById("selectTokenType");
    const assistedEl = document.getElementById("selectAssistedService");

    const dispClass = document.getElementById("dispClass");
    const dispCert = document.getElementById("dispCertificateType");
    const dispValidity = document.getElementById("dispValidity");
    const dispProduct = document.getElementById("dispProduct");

    const priceAmountEl = document.getElementById("selectorProductAmount");
    const bifurcationBox = document.getElementById("dispBifurcation");
    const dipProductPrice = document.getElementById("dipProductPrice");
    const dipTokenPrice = document.getElementById("dipTokenTypePrice");
    const dipAssistedPrice = document.getElementById("dipAssistedServicePrice");

    const disTypeOfDsc = document.getElementById("disTypeOfDsc");
    const panRadioBtn = document.getElementById("panRadioBtn");
    const aadhaarRadioBtn = document.getElementById("aadhaarRadioBtn");

    const disUserTypeOfDsc = document.getElementById("disUserTypeOfDsc");
    const asIdBtn = document.getElementById("asIdBtn");
    const forEmployeeBtn = document.getElementById("forEmployeeBtn");
    const empNoteEl = document.getElementById("empUserTypeNote");
    const qtyWrap = document.getElementById("disQuantityDsc");
    const qtyInput = document.getElementById("dscQuantity");

    const errCertType = document.getElementById("errCertType");
    const errValidity = document.getElementById("errValidity");
    const errEkycType = document.getElementById("errEkycType");
    const errOrgUserType = document.getElementById("errOrgUserType");
    const globalErr = document.getElementById("selectorGlobalError");

    function updatePrice() {
      const certVal = certTypeEl?.value || "";
      const valVal = validityEl?.value || "";
      const qty = Math.max(1, Number(qtyInput?.value || 1) || 1);

      if (!certVal || !valVal) {
        if (priceAmountEl) priceAmountEl.textContent = "0";
        if (bifurcationBox) bifurcationBox.hidden = true;
        return 0;
      }

      const base = BASE_CERT_PRICES_NO_GST[certVal] || 1508;
      const mult = VALIDITY_MULT[valVal] || 1;
      const classAdj = classEl?.value === "Class II" ? 0.85 : 1;
      const certWithGst = Math.round(base * mult * classAdj * 1.18);
      const tokenAmt = TOKEN_PRICES[tokenEl?.value || "Not Required"] || 0;
      const assistedAmt = ASSISTED_PRICES[assistedEl?.value || "Not Required"] || 0;
      const total = (certWithGst + tokenAmt + assistedAmt) * qty;

      if (dipProductPrice) dipProductPrice.textContent = String(certWithGst * qty);
      if (dipTokenPrice) dipTokenPrice.textContent = String(tokenAmt * qty);
      if (dipAssistedPrice) dipAssistedPrice.textContent = String(assistedAmt * qty);
      if (bifurcationBox) bifurcationBox.hidden = false;
      if (priceAmountEl) priceAmountEl.textContent = String(total);

      return total;
    }

    function applyUserTypeRules() {
      const userType = userTypeEl?.value || "Individual";

      // Reset errors
      [errCertType, errValidity, errEkycType, errOrgUserType].forEach((el) => {
        if (el) el.textContent = "";
      });
      if (globalErr) globalErr.hidden = true;

      toggleOption(userTypeEl, "Document Signer", false);
      toggleOption(userTypeEl, "DGFT", false);

      const showProductFields = (show) => {
        if (dispClass) dispClass.hidden = !show;
        if (dispCert) dispCert.hidden = !show;
        if (dispValidity) dispValidity.hidden = !show;
        if (dispProduct) dispProduct.hidden = !show;
      };

      if (userType === "Individual") {
        if (disTypeOfDsc) disTypeOfDsc.hidden = false;
        if (disUserTypeOfDsc) disUserTypeOfDsc.hidden = true;
        if (empNoteEl) empNoteEl.hidden = true;
        if (qtyWrap) qtyWrap.hidden = true;
        if (qtyInput) qtyInput.value = "1";
        showProductFields(true);

        toggleOption(classEl, "Class II", false);
        toggleOption(classEl, "Class III", true);
        if (classEl) classEl.value = "Class III";

        toggleOption(certTypeEl, "Document Signer", false);
        toggleOption(certTypeEl, "eSign", false);
        toggleOption(certTypeEl, "DGFT", false);
        toggleOption(certTypeEl, "Signing & Encryption", true);
        toggleOption(certTypeEl, "Encryption", true);
        toggleOption(validityEl, "3 Years", true);
        toggleOption(tokenEl, "Crypto Token", true);
      } else if (userType === "Foreign Individual") {
        if (disTypeOfDsc) disTypeOfDsc.hidden = true;
        if (disUserTypeOfDsc) disUserTypeOfDsc.hidden = true;
        if (empNoteEl) empNoteEl.hidden = true;
        if (qtyWrap) qtyWrap.hidden = true;
        if (qtyInput) qtyInput.value = "1";
        showProductFields(true);

        toggleOption(classEl, "Class II", false);
        toggleOption(classEl, "Class III", true);
        if (classEl) classEl.value = "Class III";

        toggleOption(certTypeEl, "Document Signer", false);
        toggleOption(certTypeEl, "eSign", false);
        toggleOption(certTypeEl, "DGFT", false);
        toggleOption(certTypeEl, "Signing & Encryption", true);
        toggleOption(certTypeEl, "Encryption", true);
        toggleOption(validityEl, "3 Years", true);
        toggleOption(tokenEl, "Crypto Token", true);
      } else {
        // Organization
        if (disTypeOfDsc) disTypeOfDsc.hidden = true;
        if (disUserTypeOfDsc) disUserTypeOfDsc.hidden = false;
        if (empNoteEl) empNoteEl.hidden = true;
        if (qtyWrap) qtyWrap.hidden = true;
        if (asIdBtn) asIdBtn.checked = false;
        if (forEmployeeBtn) forEmployeeBtn.checked = false;
        showProductFields(false);

        toggleOption(certTypeEl, "Document Signer", true);
        toggleOption(certTypeEl, "eSign", true);
        toggleOption(certTypeEl, "DGFT", true);
      }

      updatePrice();
    }

    userTypeEl?.addEventListener("change", applyUserTypeRules);

    [asIdBtn, forEmployeeBtn].forEach((radio) => {
      radio?.addEventListener("change", () => {
        if (errOrgUserType) errOrgUserType.textContent = "";
        if (asIdBtn?.checked) {
          if (qtyWrap) qtyWrap.hidden = false;
          if (qtyInput) qtyInput.value = "1";
          if (empNoteEl) empNoteEl.hidden = true;
          if (dispClass) dispClass.hidden = false;
          if (dispCert) dispCert.hidden = false;
          if (dispValidity) dispValidity.hidden = false;
          if (dispProduct) dispProduct.hidden = false;
        } else if (forEmployeeBtn?.checked) {
          if (qtyWrap) qtyWrap.hidden = true;
          if (empNoteEl) empNoteEl.hidden = false;
          if (dispClass) dispClass.hidden = true;
          if (dispCert) dispCert.hidden = true;
          if (dispValidity) dispValidity.hidden = true;
          if (dispProduct) dispProduct.hidden = true;
          if (certTypeEl) certTypeEl.value = "";
          if (validityEl) validityEl.value = "";
        }
        updatePrice();
      });
    });

    certTypeEl?.addEventListener("change", () => {
      if (errCertType) errCertType.textContent = "";
      certTypeEl.classList.remove("input-invalid");
      if (certTypeEl.value === "Document Signer") {
        toggleOption(classEl, "Class II", true);
        toggleOption(classEl, "Class III", false);
        if (classEl) classEl.value = "Class II";
        toggleOption(tokenEl, "Crypto Token", false);
        if (tokenEl) tokenEl.value = "Not Required";
      } else {
        toggleOption(classEl, "Class III", true);
        toggleOption(classEl, "Class II", false);
        if (classEl) classEl.value = "Class III";
        toggleOption(tokenEl, "Crypto Token", true);
      }
      if (certTypeEl.value === "DGFT") {
        toggleOption(validityEl, "3 Years", false);
        if (validityEl?.value === "3 Years") validityEl.value = "2 Years";
      } else {
        toggleOption(validityEl, "3 Years", true);
      }
      updatePrice();
    });

    validityEl?.addEventListener("change", () => {
      if (errValidity) errValidity.textContent = "";
      validityEl.classList.remove("input-invalid");
      updatePrice();
    });

    [classEl, tokenEl, assistedEl].forEach((sel) => sel?.addEventListener("change", updatePrice));

    qtyInput?.addEventListener("input", () => {
      qtyInput.value = qtyInput.value.replace(/\D/g, "");
      if (qtyInput.value === "0") qtyInput.value = "1";
      updatePrice();
    });

    [panRadioBtn, aadhaarRadioBtn].forEach((r) => {
      r?.addEventListener("change", () => {
        if (errEkycType) errEkycType.textContent = "";
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (globalErr) globalErr.hidden = true;

      const userType = userTypeEl?.value || "Individual";
      const isEmployeeMode = userType === "Organization" && forEmployeeBtn?.checked;
      let valid = true;

      if (userType === "Organization" && !asIdBtn?.checked && !forEmployeeBtn?.checked) {
        if (errOrgUserType) errOrgUserType.textContent = "Please select Authorized Signatory or Employee.";
        valid = false;
      }

      if (!isEmployeeMode) {
        if (!certTypeEl?.value) {
          if (errCertType) errCertType.textContent = "Please select Certificate Type.";
          certTypeEl?.classList.add("input-invalid");
          valid = false;
        }
        if (!validityEl?.value) {
          if (errValidity) errValidity.textContent = "Please select Validity.";
          validityEl?.classList.add("input-invalid");
          valid = false;
        }
      }

      if (userType === "Individual" && !panRadioBtn?.checked && !aadhaarRadioBtn?.checked) {
        if (errEkycType) errEkycType.textContent = "Please select PAN or Aadhaar eKYC.";
        valid = false;
      }

      if (!valid) {
        if (globalErr) {
          globalErr.textContent = "Please complete all required product selections above.";
          globalErr.hidden = false;
        }
        return;
      }

      const finalAmount = updatePrice();
      let kycType = userType;
      if (userType === "Individual") {
        kycType = panRadioBtn?.checked ? "PAN" : "Aadhaar";
      } else if (userType === "Organization") {
        kycType = forEmployeeBtn?.checked ? "Employee eKYC" : "Authorized Signatory";
      }

      const params = new URLSearchParams({
        userType,
        certificateClass: classEl?.value || "Class III",
        certificateType: certTypeEl?.value || "Signing & Encryption",
        validity: validityEl?.value || "2 Years",
        tokenType: tokenEl?.value || "Not Required",
        assistedService: assistedEl?.value || "Not Required",
        quantity: String(Math.max(1, Number(qtyInput?.value || 1) || 1)),
        kycType,
        productAmount: String(finalAmount || 1779)
      });

      window.location.href = `dsc-registration.html?${params.toString()}`;
    });

    applyUserTypeRules();
  }

  document.addEventListener("DOMContentLoaded", initDscSelector);
})();
