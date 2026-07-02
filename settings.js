/**
 * Settings & Profile Controller
 * Controls administrator university specifications and handles student profile self-edits.
 */

window.Settings = {
  currentSettings: null,

  async init(currentUser) {
    window.App.showLoading();
    
    // Auto-setup Phone Formatter if available (e.g. on profile page)
    if (window.Auth && window.Auth.setupPhoneFormatters) {
      window.Auth.setupPhoneFormatters();
    }

    await this.fetchSettings();
    this.setupListeners(currentUser);
    this.renderUserProfile(currentUser);

    window.App.hideLoading();
  },

  async fetchSettings() {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        this.currentSettings = data.settings;
        this.populateSettingsForm(data.settings);
      }
    } catch (err) {
      console.error("Failed to load settings:", err);
    }
  },

  populateSettingsForm(settings) {
    if (!settings) return;

    const uniField = document.getElementById("settings-uni-name");
    const semField = document.getElementById("settings-semester");
    const selfUpdateCheck = document.getElementById("settings-self-update");
    const statusField = document.getElementById("settings-status");

    if (uniField) uniField.value = settings.universityName || "";
    if (semField) semField.value = settings.activeSemester || "";
    if (selfUpdateCheck) selfUpdateCheck.checked = !!settings.allowSelfUpdate;
    if (statusField) statusField.value = settings.systemStatus || "Online";
  },

  renderUserProfile(currentUser) {
    const nameField = document.getElementById("profile-name-display");
    const roleField = document.getElementById("profile-role-display");
    const idField = document.getElementById("profile-id-display");
    const deptField = document.getElementById("profile-dept-display");
    const yearField = document.getElementById("profile-year-display");
    const phoneInput = document.getElementById("phone-input");
    const countrySelect = document.getElementById("country-select");

    if (nameField) nameField.textContent = currentUser.fullName;
    if (roleField) roleField.textContent = currentUser.role;
    if (idField) idField.textContent = currentUser.id;

    if (deptField && yearField) {
      if (currentUser.role === "Administrator") {
        deptField.parentElement.style.display = "none";
        yearField.parentElement.style.display = "none";
      } else {
        deptField.textContent = currentUser.department || "N/A";
        yearField.textContent = currentUser.academicYear || "N/A";
      }
    }

    // Load initial values for inputs if they exist
    if (phoneInput && currentUser.phoneNumber) {
      phoneInput.value = currentUser.phoneNumber;
    }
    if (countrySelect && currentUser.countryCode) {
      countrySelect.value = currentUser.countryCode;
    }

    // Render avatar photo if exists
    this.renderAvatarImage(currentUser.id);
  },

  setupListeners(currentUser) {
    // 1. System Settings Form
    const settingsForm = document.getElementById("system-settings-form");
    if (settingsForm) {
      if (currentUser.role !== "Administrator") {
        // Disable fields for non-admins
        const inputs = settingsForm.querySelectorAll("input, select, button");
        inputs.forEach(input => input.disabled = true);
        const submitBtn = settingsForm.querySelector("button[type='submit']");
        if (submitBtn) submitBtn.style.display = "none";
      } else {
        settingsForm.addEventListener("submit", async (e) => {
          e.preventDefault();
          await this.saveSystemSettings();
        });
      }
    }

    // 2. Personal Profile Update Form
    const profileForm = document.getElementById("user-profile-form");
    if (profileForm) {
      profileForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        await this.saveUserProfile(currentUser);
      });
    }

    // 3. Avatar click triggers file upload click
    const photoUploader = document.getElementById("photo-upload-frame");
    const photoInput = document.getElementById("photo-file-input");
    if (photoUploader && photoInput) {
      photoUploader.addEventListener("click", () => photoInput.click());
      photoInput.addEventListener("change", (e) => {
        if (e.target.files.length > 0) {
          this.handleAvatarSelected(e.target.files[0], currentUser.id);
        }
      });
    }
  },

  async saveSystemSettings() {
    const universityName = document.getElementById("settings-uni-name").value.trim();
    const activeSemester = document.getElementById("settings-semester").value.trim();
    const allowSelfUpdate = document.getElementById("settings-self-update").checked;
    const systemStatus = document.getElementById("settings-status").value;

    if (!universityName || !activeSemester) {
      window.App.showToast("Required settings parameters missing.", "warning");
      return;
    }

    try {
      window.App.showLoading();
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ universityName, activeSemester, allowSelfUpdate, systemStatus })
      });

      if (res.ok) {
        window.App.showToast("Global system configurations saved successfully.", "success");
        await this.fetchSettings();
      } else {
        window.App.showToast("Failed to modify system configurations.", "danger");
      }
    } catch (err) {
      window.App.showToast("Database communication timeout.", "danger");
    } finally {
      window.App.hideLoading();
    }
  },

  async saveUserProfile(currentUser) {
    const phoneNumber = document.getElementById("phone-input").value.trim();
    const countrySelect = document.getElementById("country-select");
    const countryCode = countrySelect ? countrySelect.value : currentUser.countryCode;
    const countryName = countrySelect ? countrySelect.options[countrySelect.selectedIndex].text.split("(")[0].trim() : currentUser.countryName;

    if (!phoneNumber) {
      window.App.showToast("Phone number cannot be blank.", "warning");
      return;
    }

    // Check if self-update is disabled for students
    if (currentUser.role !== "Administrator" && this.currentSettings && !this.currentSettings.allowSelfUpdate) {
      window.App.showToast("Profile self-updates are currently locked by administrative policy.", "danger");
      return;
    }

    const payload = {
      phoneNumber,
      countryCode,
      countryName
    };

    try {
      window.App.showLoading();
      const res = await fetch(`/api/students/${currentUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        window.App.showToast("Profile details updated successfully.", "success");
        // Reload page to reflect layout badge changes
        setTimeout(() => window.location.reload(), 1000);
      } else {
        const err = await res.json();
        window.App.showToast(err.error || "Failed to update profile.", "danger");
      }
    } catch (err) {
      window.App.showToast("Backend connection timeout.", "danger");
    } finally {
      window.App.hideLoading();
    }
  },

  handleAvatarSelected(file, studentId) {
    // Read as Base64 to save to local photo storage
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target.result;
      
      try {
        window.App.showLoading();
        // Save base64 photo via PUT student
        const res = await fetch(`/api/students/${studentId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photo: base64Data })
        });

        if (res.ok) {
          window.App.showToast("Profile picture uploaded successfully.", "success");
          const img = document.querySelector("#photo-upload-frame img");
          if (img) img.src = base64Data;
          
          // Also sync sidebar profile pictures
          const sidebars = document.querySelectorAll(".user-badge-avatar");
          sidebars.forEach(bar => {
            bar.innerHTML = `<img src="${base64Data}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
          });
        } else {
          window.App.showToast("Failed to upload avatar.", "danger");
        }
      } catch (err) {
        window.App.showToast("Error uploading avatar.", "danger");
      } finally {
        window.App.hideLoading();
      }
    };
    reader.readAsDataURL(file);
  },

  renderAvatarImage(studentId) {
    // Fetch students to find photo
    fetch("/api/students")
      .then(res => res.json())
      .then(data => {
        const myself = data.students.find(s => s.id === studentId);
        if (myself && myself.photo) {
          const img = document.querySelector("#photo-upload-frame img");
          if (img) img.src = myself.photo;
        }
      })
      .catch(err => console.error("Could not fetch avatar photo", err));
  }
};
