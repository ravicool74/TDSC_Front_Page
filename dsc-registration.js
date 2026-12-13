(() => {
  "use strict";

  const OMS_INQUIRY_ENDPOINT = "https://tdsc-oms-backend.onrender.com/api/public/inquiries";
  const BASE_PRICE = 1779;

  function setError(inputEl, errId, message) {
    const errEl = document.getElementById(errId);
    if (errEl) errEl.textContent = message || "";
    if (inputEl) inputEl.classList.toggle("input-invalid", Boolean(message));
    return !message;
  }

  function isAtLeast18(dateStr) {
    if (!dateStr) return false;
    const dob = new Date(dateStr);
    if (Number.isNaN(dob.getTime())) return false;
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
      age -= 1;
    }
    return age >= 18;
  }

  function initDscForm() {
    const form = document.getElementById("dscPanForm");
    if (!form) return;

    const classEl = document.getElementById("dscClass");
    const tokenEl = document.getElementById("dscTokenType");
    const typeEl = document.getElementById("dscType");
    const validityEl = document.getElementById("dscValidity");
    const priceEl = document.getElementById("dscPriceAmount");

    const panNameEl = document.getElementById("dscPanName");
    const genderEl = document.getElementById("dscGender");
    const dobEl = document.getElementById("dscDob");
    const panNoEl = document.getElementById("dscPanNumber");
    const emailEl = document.getElementById("dscEmail");
    const mobileEl = document.getElementById("dscMobile");
    const ekycIdEl = document.getElementById("dscEkycId");
    const pinEl = document.getElementById("dscEkycPin");
    const togglePinBtn = document.getElementById("togglePinBtn");
    const bpCodeEl = document.getElementById("dscBpCode");
    const bpRadios = document.querySelectorAll('input[name="bpChoice"]');

    const addressEl = document.getElementById("dscAddress");
    const pincodeEl = document.getElementById("dscPincode");
    const cityEl = document.getElementById("dscCity");
    const stateEl = document.getElementById("dscState");

    const idProofEl = document.getElementById("dscIdProof");
    const addressProofEl = document.getElementById("dscAddressProof");
    const photoInputEl = document.getElementById("dscPhotoInput");
    const dropzoneEl = document.getElementById("dscDropzone");
    const dropPlaceholderEl = document.getElementById("dscDropPlaceholder");
    const photoPreviewEl = document.getElementById("dscPhotoPreview");
    const remarkEl = document.getElementById("dscRemark");

    const globalErrorEl = document.getElementById("dscGlobalError");
    const submitBtn = document.getElementById("dscSubmitBtn");
    const receiptView = document.getElementById("dscReceiptView");
    const receiptMsg = document.getElementById("dscReceiptMessage");
    const receiptSummary = document.getElementById("dscReceiptSummary");
    const printBtn = document.getElementById("dscPrintBtn");
    const whatsappBtn = document.getElementById("dscWhatsappBtn");
    const resetBtn = document.getElementById("dscResetBtn");

    // Set max DOB to today
    if (dobEl) {
      dobEl.max = new Date().toISOString().split("T")[0];
    }

    // Read URL query params passed from dsc-select.html
    const query = new URLSearchParams(window.location.search);
    const paramUserType = query.get("userType") || "";
    const paramKycType = query.get("kycType") || "";
    const paramAssisted = query.get("assistedService") || "";
    const paramQty = Math.max(1, Number(query.get("quantity") || 1) || 1);
    let overridePrice = query.get("productAmount") ? Number(query.get("productAmount")) : null;

    function selectOrAddOption(selectEl, val) {
      if (!selectEl || !val) return;
      const exists = Array.from(selectEl.options).some((o) => o.value === val);
      if (!exists) {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        selectEl.appendChild(opt);
      }
      selectEl.value = val;
    }

    selectOrAddOption(classEl, query.get("certificateClass"));
    selectOrAddOption(tokenEl, query.get("tokenType"));
    selectOrAddOption(typeEl, query.get("certificateType"));
    selectOrAddOption(validityEl, query.get("validity"));

    const bannerEl = document.getElementById("dscSelectionBanner");
    const bannerSummaryEl = document.getElementById("dscSelectionSummary");
    if (bannerEl && bannerSummaryEl && (paramUserType || paramKycType)) {
      const parts = [];
      if (paramUserType) parts.push(`User: ${paramUserType}`);
      if (paramKycType) parts.push(`eKYC: ${paramKycType}`);
      if (paramAssisted && paramAssisted !== "Not Required") parts.push(`Assisted: ${paramAssisted}`);
      if (paramQty > 1) parts.push(`Qty: ${paramQty}`);
      bannerSummaryEl.textContent = parts.join(" • ");
      bannerEl.hidden = false;
    }

    // Dynamic Price Calculator
    function updatePrice(fromUserChange = false) {
      if (fromUserChange) overridePrice = null;
      if (overridePrice !== null && !Number.isNaN(overridePrice) && overridePrice > 0) {
        if (priceEl) priceEl.textContent = String(overridePrice);
        return overridePrice;
      }
      const getExtra = (sel) => Number(sel?.selectedOptions?.[0]?.dataset.extra || 0);
      const total = Math.max(499, BASE_PRICE + getExtra(tokenEl) + getExtra(typeEl) + getExtra(validityEl)) * paramQty;
      if (priceEl) priceEl.textContent = String(total);
      return total;
    }
    [classEl, tokenEl, typeEl, validityEl].forEach((sel) => sel?.addEventListener("change", () => updatePrice(true)));
    updatePrice(false);

    // Auto-sanitize inputs & sync eKYC ID
    panNameEl?.addEventListener("input", () => {
      panNameEl.value = panNameEl.value.replace(/[^A-Za-z .']/g, "");
    });

    panNoEl?.addEventListener("input", () => {
      panNoEl.value = panNoEl.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (ekycIdEl) {
        ekycIdEl.value = panNoEl.value.length === 10 ? `${panNoEl.value}@pan.tdsc` : "";
      }
    });

    mobileEl?.addEventListener("input", () => {
      mobileEl.value = mobileEl.value.replace(/\D/g, "").slice(0, 10);
    });

    pinEl?.addEventListener("input", () => {
      pinEl.value = pinEl.value.replace(/\D/g, "").slice(0, 6);
    });

    pincodeEl?.addEventListener("input", () => {
      pincodeEl.value = pincodeEl.value.replace(/\D/g, "").slice(0, 6);
    });

    // Show/Hide PIN toggle
    togglePinBtn?.addEventListener("click", () => {
      if (!pinEl) return;
      const showing = pinEl.type === "text";
      pinEl.type = showing ? "password" : "text";
      togglePinBtn.textContent = showing ? "Show" : "Hide";
    });

    // BP Code Yes/No toggle
    bpRadios.forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!bpCodeEl) return;
        const hasBp = radio.value === "yes" && radio.checked;
        bpCodeEl.hidden = !hasBp;
        if (!hasBp) bpCodeEl.value = "";
      });
    });

    // File validation helpers
    function handleDocChange(inputEl, metaId, errId) {
      const metaEl = document.getElementById(metaId);
      const file = inputEl?.files?.[0];
      if (!file) {
        if (metaEl) metaEl.textContent = "No file selected";
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        inputEl.value = "";
        if (metaEl) metaEl.textContent = "No file selected";
        setError(inputEl, errId, "File size cannot exceed 5 MB.");
        return false;
      }
      const sizeKb = (file.size / 1024).toFixed(1);
      if (metaEl) metaEl.textContent = `${file.name} (${sizeKb} KB)`;
      setError(inputEl, errId, "");
      return true;
    }

    idProofEl?.addEventListener("change", () => handleDocChange(idProofEl, "metaIdProof", "errIdProof"));
    addressProofEl?.addEventListener("change", () => handleDocChange(addressProofEl, "metaAddressProof", "errAddressProof"));

    // Photo drag & drop + preview (< 2 MB)
    function handlePhotoFile(file) {
      if (!file) return;
      if (!/^image\/(jpeg|jpg|png)$/i.test(file.type)) {
        photoInputEl.value = "";
        setError(photoInputEl, "errPhoto", "Only JPG, JPEG, or PNG images are allowed.");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        photoInputEl.value = "";
        setError(photoInputEl, "errPhoto", "Photo size cannot exceed 2 MB.");
        return;
      }
      setError(photoInputEl, "errPhoto", "");
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (photoPreviewEl && dropPlaceholderEl) {
          photoPreviewEl.src = String(ev.target?.result || "");
          photoPreviewEl.hidden = false;
          dropPlaceholderEl.hidden = true;
        }
      };
      reader.readAsDataURL(file);
    }

    photoInputEl?.addEventListener("change", () => handlePhotoFile(photoInputEl.files?.[0]));
    dropzoneEl?.addEventListener("dragover", () => dropzoneEl.classList.add("is-dragging"));
    dropzoneEl?.addEventListener("dragleave", () => dropzoneEl.classList.remove("is-dragging"));
    dropzoneEl?.addEventListener("drop", () => dropzoneEl.classList.remove("is-dragging"));

    function validateAll() {
      let ok = true;
      const nameVal = (panNameEl?.value || "").trim();
      const nameRegex = /^(?![\s.'.])(?!.*\s{2})(?!.*\s$)[A-Za-z.' ]+$/;
      ok = setError(panNameEl, "errPanName", nameVal.length >= 2 && nameRegex.test(nameVal) ? "" : "Enter valid name as per PAN (letters only).") && ok;

      ok = setError(genderEl, "errGender", genderEl?.value ? "" : "Please select gender.") && ok;
      ok = setError(dobEl, "errDob", isAtLeast18(dobEl?.value) ? "" : "Applicant must be at least 18 years old.") && ok;

      const panVal = (panNoEl?.value || "").trim().toUpperCase();
      ok = setError(panNoEl, "errPanNumber", /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panVal) ? "" : "Enter valid 10-character PAN (e.g. ABCDE1234F).") && ok;

      const emailVal = (emailEl?.value || "").trim();
      ok = setError(emailEl, "errEmail", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal) ? "" : "Enter valid email address.") && ok;

      const mobVal = (mobileEl?.value || "").trim();
      ok = setError(mobileEl, "errMobile", /^[1-9][0-9]{9}$/.test(mobVal) ? "" : "Enter valid 10-digit mobile number.") && ok;

      const pinVal = (pinEl?.value || "").trim();
      ok = setError(pinEl, "errPin", /^[0-9]{6}$/.test(pinVal) ? "" : "Enter a 6-digit numeric eKYC PIN.") && ok;

      const addrVal = (addressEl?.value || "").trim();
      ok = setError(addressEl, "errAddress", addrVal.length >= 20 ? "" : "Address must be at least 20 characters.") && ok;

      const pincodeVal = (pincodeEl?.value || "").trim();
      ok = setError(pincodeEl, "errPincode", /^[1-9][0-9]{5}$/.test(pincodeVal) ? "" : "Enter valid 6-digit pincode.") && ok;

      ok = setError(cityEl, "errCity", (cityEl?.value || "").trim() ? "" : "City is required.") && ok;
      ok = setError(stateEl, "errState", (stateEl?.value || "").trim() ? "" : "State is required.") && ok;

      ok = setError(idProofEl, "errIdProof", idProofEl?.files?.length ? "" : "Please upload ID Proof.") && ok;
      ok = setError(addressProofEl, "errAddressProof", addressProofEl?.files?.length ? "" : "Please upload Address Proof.") && ok;
      ok = setError(photoInputEl, "errPhoto", photoInputEl?.files?.length ? "" : "Please upload applicant photo.") && ok;

      return ok;
    }

    function renderReceipt(refId, details) {
      if (!receiptSummary) return;
      receiptSummary.replaceChildren();
      const rows = [
        ["Reference ID", refId],
        ["DSC Plan", `${details.certificateClass} - ${details.certificateType} (${details.validity})`],
        ["Token & Price", `${details.tokenType} | Rs. ${details.price}`],
        ["PAN Applicant", `${details.name} (${details.pan})`],
        ["Gender / DOB", `${details.gender} | ${details.dob}`],
        ["eKYC ID", details.ekycId],
        ["Mobile / Email", `${details.phone} | ${details.email}`],
        ["Location", `${details.city}, ${details.state} - ${details.pincode}`]
      ];
      if (details.bpCode) rows.push(["BP Code", details.bpCode]);

      rows.forEach(([label, value]) => {
        const row = document.createElement("div");
        row.className = "inquiry-summary-row";
        const span = document.createElement("span");
        span.textContent = label;
        const strong = document.createElement("strong");
        strong.textContent = value;
        row.append(span, strong);
        receiptSummary.appendChild(row);
      });
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (globalErrorEl) globalErrorEl.hidden = true;

      if (!validateAll()) {
        if (globalErrorEl) {
          globalErrorEl.textContent = "Please fix the highlighted fields before submitting.";
          globalErrorEl.hidden = false;
        }
        form.querySelector(".input-invalid")?.focus();
        return;
      }

      const price = updatePrice();
      const bpChoice = document.querySelector('input[name="bpChoice"]:checked')?.value || "yes";
      const bpCode = bpChoice === "yes" ? (bpCodeEl?.value || "").trim().toUpperCase() : "";

      const details = {
        certificateClass: classEl?.value || "Class III",
        tokenType: tokenEl?.value || "Not Required",
        certificateType: typeEl?.value || "Signing & Encryption",
        validity: validityEl?.value || "2 Years",
        price,
        name: panNameEl.value.trim(),
        gender: genderEl.value,
        dob: dobEl.value,
        pan: panNoEl.value.trim().toUpperCase(),
        ekycId: ekycIdEl?.value || `${panNoEl.value.trim().toUpperCase()}@pan.tdsc`,
        phone: mobileEl.value.trim(),
        email: emailEl.value.trim(),
        bpCode,
        address: addressEl.value.trim(),
        pincode: pincodeEl.value.trim(),
        city: cityEl.value.trim(),
        state: stateEl.value.trim(),
        remark: (remarkEl?.value || "").trim()
      };

      const notesSummary = [
        `[DSC PAN Application]`,
        paramUserType ? `User Type: ${paramUserType} | eKYC: ${paramKycType || "PAN"} | Qty: ${paramQty}` : "",
        `Plan: ${details.certificateClass}, ${details.certificateType}, ${details.validity}, Token: ${details.tokenType} (Rs.${details.price})`,
        paramAssisted && paramAssisted !== "Not Required" ? `Assisted Service: ${paramAssisted}` : "",
        `PAN: ${details.pan} | Gender: ${details.gender} | DOB: ${details.dob}`,
        `eKYC ID: ${details.ekycId}`,
        `Address: ${details.address}, ${details.city}, ${details.state} - ${details.pincode}`,
        details.bpCode ? `BP Code: ${details.bpCode}` : "",
        `Files selected: Photo (${photoInputEl.files[0].name}), ID (${idProofEl.files[0].name}), Addr (${addressProofEl.files[0].name})`,
        details.remark ? `Remark: ${details.remark}` : ""
      ].filter(Boolean).join("\n");

      const payload = {
        service: "Digital Signature Certificates",
        name: details.name,
        phone: details.phone,
        email: details.email,
        notes: notesSummary,
        source: "website"
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting to TDSC OMS...";
      }

      let refId = `DSC-${Date.now().toString().slice(-6)}`;
      let msg = `Thank you, ${details.name}! Your DSC PAN application has been submitted to our TDSC processing team.`;

      try {
        const res = await fetch(OMS_INQUIRY_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.message || data.error || "Unable to submit DSC application.");
        }
        const remoteId = data.inquiryId || data.id || data.inquiry?.id;
        if (remoteId) refId = String(remoteId);
        if (data.message) msg = data.message;
      } catch (err) {
        if (globalErrorEl) {
          globalErrorEl.textContent = err.message || "Unable to reach TDSC OMS server. Please check your connection and try again.";
          globalErrorEl.hidden = false;
        }
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Proceed & Submit DSC Application";
        }
        return;
      }

      if (whatsappBtn) {
        const waText = [
          `Hello TDSC Team, I submitted a DSC PAN Application:`,
          `Ref: ${refId}`,
          `Name: ${details.name} (${details.pan})`,
          `Plan: ${details.certificateClass} - ${details.certificateType} (${details.validity})`,
          `Token: ${details.tokenType} | Rs. ${details.price}`,
          `Phone: ${details.phone} | Email: ${details.email}`,
          `City/State: ${details.city}, ${details.state} - ${details.pincode}`
        ].join("\n");
        whatsappBtn.href = `https://wa.me/919771054375?text=${encodeURIComponent(waText)}`;
      }

      renderReceipt(refId, details);
      form.hidden = true;
      if (receiptMsg) receiptMsg.textContent = msg;
      if (receiptView) receiptView.hidden = false;

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Proceed & Submit DSC Application";
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    printBtn?.addEventListener("click", () => window.print());

    resetBtn?.addEventListener("click", () => {
      form.reset();
      updatePrice();
      if (ekycIdEl) ekycIdEl.value = "";
      if (photoPreviewEl && dropPlaceholderEl) {
        photoPreviewEl.hidden = true;
        dropPlaceholderEl.hidden = false;
      }
      document.getElementById("metaIdProof").textContent = "No file selected";
      document.getElementById("metaAddressProof").textContent = "No file selected";
      if (receiptView) receiptView.hidden = true;
      form.hidden = false;
    });
  }

  document.addEventListener("DOMContentLoaded", initDscForm);
})();
