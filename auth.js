/**
 * Authentication & Session Guard Module
 * Enforces Role-Based Access Control (RBAC) and coordinates login/logout services.
 */

window.Auth = {
  currentUser: null,
  countries: [
    { code: "US", name: "United States", flag: "🇺🇸", dial: "+1" },
    { code: "GB", name: "United Kingdom", flag: "🇬🇧", dial: "+44" },
    { code: "CA", name: "Canada", flag: "🇨🇦", dial: "+1" },
    { code: "NG", name: "Nigeria", flag: "🇳🇬", dial: "+234" },
    { code: "AE", name: "United Arab Emirates", flag: "🇦🇪", dial: "+971" },
    { code: "JP", name: "Japan", flag: "🇯🇵", dial: "+81" },
    { code: "EG", name: "Egypt", flag: "🇪🇬", dial: "+20" },
    { code: "IN", name: "India", flag: "🇮🇳", dial: "+91" },
    { code: "SA", name: "Saudi Arabia", flag: "🇸🇦", dial: "+966" },
    { code: "YE", name: "Yemen", flag: "🇾🇪", dial: "+967" }
  ],

  async checkSession(activePage) {
    const isLoginPage = window.location.pathname.includes("login.html") || window.location.pathname === "/";

    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        this.currentUser = data.user;
        window.currentUser = data.user;

        // If logged in and trying to access login, redirect to dashboard
        if (isLoginPage) {
          window.location.href = "/pages/dashboard.html";
          return;
        }

        // RBAC Page guards
        const isAdmin = this.currentUser.role === "Administrator";
        const isRep = this.currentUser.role === "Class Representative";

        if (activePage === "students" && !isAdmin) {
          window.location.href = "/pages/dashboard.html?error=unauthorized";
          return;
        }

        if (activePage === "admin-panel" && !isAdmin) {
          window.location.href = "/pages/dashboard.html?error=unauthorized";
          return;
        }

        // Inject layouts dynamically
        if (window.App && window.App.injectCommonLayout) {
          window.App.injectCommonLayout(activePage, this.currentUser);
        }

        // Callback for specific pages to load data
        if (window.onSessionLoaded) {
          window.onSessionLoaded(this.currentUser);
        }

      } else {
        // Not logged in
        if (!isLoginPage) {
          window.location.href = "/pages/login.html";
        }
      }
    } catch (err) {
      console.error("Session verification failed:", err);
      if (!isLoginPage) {
        window.location.href = "/pages/login.html";
      }
    }
  },

  async login(loginCode, accountType) {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginCode, accountType })
      });

      if (response.ok) {
        const data = await response.json();
        window.App.showToast("Login successful! Redirecting...", "success");
        setTimeout(() => {
          window.location.href = "/pages/dashboard.html";
        }, 1000);
      } else {
        const err = await response.json();
        window.App.showToast(err.error || "Authentication failed.", "danger");
      }
    } catch (err) {
      window.App.showToast("Connection to authentication server lost.", "danger");
    }
  },

  async logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/pages/login.html";
    } catch (err) {
      window.location.href = "/pages/login.html";
    }
  },

  // Setup international phone formatter and selectors
  setupPhoneFormatters() {
    const countrySelect = document.getElementById("country-select");
    const flagDisplay = document.getElementById("flag-display");
    const phoneInput = document.getElementById("phone-input");

    if (!countrySelect || !phoneInput) return;

    // Populate country selector dropdown
    countrySelect.innerHTML = this.countries
      .map(c => {
        const localizedName = window.App && window.App.t ? window.App.t(c.name) : c.name;
        return `<option value="${c.code}" data-dial="${c.dial}" data-flag="${c.flag}">${localizedName} (${c.dial})</option>`;
      })
      .join("");

    // Trigger select change handler
    const updateDial = () => {
      const selectedOption = countrySelect.options[countrySelect.selectedIndex];
      const dial = selectedOption.getAttribute("data-dial");
      const flag = selectedOption.getAttribute("data-flag");

      if (flagDisplay) {
        flagDisplay.textContent = flag;
      }

      // If phone input is empty, fill with standard dial prefix
      if (!phoneInput.value || phoneInput.value.startsWith("+")) {
        phoneInput.value = dial + " ";
      }
    };

    countrySelect.addEventListener("change", updateDial);
    updateDial(); // Seed initially

    // Format phone digits automatically
    phoneInput.addEventListener("input", (e) => {
      let val = e.target.value.replace(/[^\d+ ]/g, ""); // strip non-numeric
      
      // Prevent deleting dial prefix entirely
      const selectedOption = countrySelect.options[countrySelect.selectedIndex];
      const dial = selectedOption.getAttribute("data-dial");
      
      if (!val.startsWith(dial)) {
        val = dial + " " + val.replace(dial, "").trim();
      }
      
      e.target.value = val;
    });
  }
};
