/**
 * Core Application Manager
 * Handles UI interactions, layouts, theme toggling, loading overlays, translation systems, and toast systems.
 */

window.Translations = {
  ar: {
    // Menu & Sidebar Navigation
    "dashboard": "لوحة التحكم",
    "Dashboard": "لوحة التحكم",
    "students": "إدارة الطلاب",
    "Manage Students": "إدارة الطلاب",
    "materials": "المواد الدراسية",
    "Study Materials": "المواد الدراسية",
    "attendance": "الحضور والغياب",
    "Attendance": "الحضور والغياب",
    "My Attendance": "حضوري وغيابي",
    "notifications": "لوحة الإعلانات",
    "Announcements": "الإعلانات",
    "settings": "الإعدادات",
    "Settings": "الإعدادات",
    "admin-panel": "لوحة المسؤول",
    "Admin Panel": "لوحة المسؤول",
    "Logout": "تسجيل الخروج",
    "Pages / ": "الصفحات / ",
    "Overview": "نظرة عامة",
    "My Profile": "ملفي الشخصي",
    "Profile": "الملف الشخصي",
    "National Institute Portal": "بوابة المعهد الوطني",

    // Common Layout Titles & Telemetry
    "Welcome back to National Institute Portal": "مرحباً بك مجدداً في بوابة المعهد الوطني",
    "Review university analytical logs, materials directories, and academic attendance logs.": "راجع التقارير التحليلية للمعهد، وأدلة المواد، وسجلات الحضور والغياب الأكاديمية.",
    "System State: Live Connection": "حالة النظام: اتصال مباشر",
    "System Status:": "حالة النظام:",
    "System Status": "حالة النظام",
    "Total Students": "إجمالي الطلاب",
    "Course Syllabi": "المناهج الدراسية",
    "Assigned Reps": "الممثلين المعينين",
    "Today's Attendance": "حضور اليوم",
    "Academic Department Distribution": "توزيع الأقسام الأكاديمية",
    "Recent Admissions": "أحدث المقبولين",
    "View Student Register": "عرض سجل الطلاب",
    "University Announcements": "إعلانات الجامعة",
    "All Board": "كل الإعلانات",
    "System Audit Logs": "سجلات التدقيق الأمني",
    "Authorized log summaries": "ملخص السجلات المصرح بها",
    "Student": "الطالب",
    "Department": "القسم",
    "Academic Year": "السنة الدراسية",
    "Status": "الحالة",
    "Active": "نشط",
    "Inactive": "غير نشط",
    "N/A": "غير متوفر",
    "Yes": "نعم",
    "No": "لا",

    // Login Page
    "Sign in to your Portal": "تسجيل الدخول إلى البوابة",
    "Enter your credentials below to access National Institute Portal": "أدخل بيانات الاعتماد الخاصة بك أدناه للوصول إلى بوابة المعهد الوطني",
    "Unique Access Code": "رمز الدخول الفريد",
    "e.g., ADMIN123, STU123, REP123": "مثال: ADMIN123, STU123, REP123",
    "Choose Account Domain": "اختر مجال الحساب",
    "System Administrator": "مسؤول النظام",
    "Class Representative": "ممثل الفصل",
    "Regular Student": "طالب عادي",
    "Authenticate Session": "التحقق من الجلسة",
    "Authenticating...": "جاري التحقق...",
    "Sign In to Portal": "تسجيل الدخول إلى البوابة",
    "Account Type": "نوع الحساب",
    "Student Portal": "بوابة الطالب",
    "Academic Administrator": "مسؤول أكاديمي",
    "Full Name": "الاسم الكامل",
    "Enter your full name": "أدخل اسمك الكامل",
    "Country of Residence": "بلد الإقامة",
    "Phone Number": "رقم الهاتف",
    "Credential Login Code": "رمز دخول الاعتماد",
    "Enter code (e.g. STU123 / ADMIN123)": "أدخل الرمز (مثال: STU123 / ADMIN123)",
    "National Institute Academic Management System": "نظام الإدارة الأكاديمية للمعهد الوطني",
    "National Institute Portal Authentication...": "مصادقة بوابة المعهد الوطني...",
    "Access Portal": "الوصول للبوابة",
    "Demo Admin:": "المسؤول التجريبي:",
    "Rep:": "الممثل:",
    "Student:": "الطالب:",

    // Countries List
    "United States": "الولايات المتحدة",
    "United Kingdom": "المملكة المتحدة",
    "Canada": "كندا",
    "Nigeria": "نيجيريا",
    "United Arab Emirates": "الإمارات العربية المتحدة",
    "Japan": "اليابان",
    "Egypt": "مصر",
    "India": "الهند",
    "Saudi Arabia": "المملكة العربية السعودية",
    "Yemen": "اليمن",

    // Settings Page
    "Global System Configurations": "تكوينات النظام العامة",
    "Modify core university terms, profile self-update rules, and maintenance modes.": "تعديل الشروط الأساسية للجامعة، وقواعد التحديث الذاتي للملف الشخصي، وأوضاع الصيانة.",
    "University Institution Name": "اسم المؤسسة الجامعية",
    "Active Portal Term/Semester": "الفصل الدراسي النشط للبوابة",
    "Allow Students Self-Updates": "السماح للطلاب بالتحديثات الذاتية",
    "When enabled, students are permitted to edit their personal contact numbers and avatars. When locked, only Administrators may modify.": "عند التمكين، يُسمح للطلاب بتعديل أرقام هواتفهم الرمزية وصورهم الشخصية. وعند القفل، يمكن للمسؤولين فقط التعديل.",
    "Core Portal Server Status": "حالة خادم البوابة الأساسية",
    "Online (General Student / Rep Admissions Active)": "متصل (قبول الطلاب والممثلين نشط)",
    "Maintenance Mode (Show Warning ribbons)": "وضع الصيانة (عرض شريط التحذير)",
    "Save Configuration Modifications": "حفظ تعديلات التكوين",

    // Materials Page
    "University Materials Vault": "خزنة المواد الجامعية",
    "Securely upload, search, and download verified academic syllabi and assets.": "قم برفع المناهج والمواد الأكاديمية المعتمدة والبحث عنها وتنزيلها بشكل آمن.",
    "Upload New Syllabus Document": "رفع مستند منهج دراسي جديد",
    "Document Title": "عنوان المستند",
    "Select Target Department": "اختر القسم المستهدف",
    "Select Academic Year": "اختر السنة الأكاديمية",
    "Drag & Drop File Here": "اسحب المستند وأفلته هنا",
    "or click to browse your local device.": "أو انقر لتصفح جهازك المحلي.",
    "Selected document:": "المستند المحدد:",
    "Cancel": "إلغاء",
    "Publish Syllabus": "نشر المنهج الأكاديمي",
    "Search academic vault...": "البحث في الخزنة الأكاديمية...",
    "All Years": "كل السنوات",
    "All Departments": "كل الأقسام",
    "Title / File Name": "العنوان / اسم الملف",
    "Uploaded By": "تم الرفع بواسطة",
    "File Size": "حجم الملف",
    "Actions": "الإجراءات",

    // Attendance Page
    "Daily Attendance Log Sheets": "أوراق سجلات الحضور اليومية",
    "Create, update, and audit student daily attendance sheets.": "إنشاء وتحديث وتدقيق أوراق حضور الطلاب اليومية.",
    "Open Today's Attendance Sheet": "فتح ورقة حضور اليوم",
    "Review Attendance Ledger": "مراجعة دفتر الحضور والغياب",
    "Select Date": "اختر التاريخ",
    "Record Today's Attendance": "تسجيل حضور اليوم",
    "Student Name": "اسم الطالب",
    "Mark Status": "تحديد الحالة",
    "Present": "حاضر",
    "Absent": "غائب",
    "Late": "متأخر",
    "Submit Today's Attendance": "إرسال حضور اليوم",
    "Your Personal Attendance Log": "سجل حضورك الشخصي",
    "Date": "التاريخ",

    // Announcements / Notifications page
    "Announcements Bulletin Board": "لوحة إعلانات الجامعة",
    "Publish urgent global or department-specific academic memos.": "نشر المذكرات الأكاديمية العاجلة العامة أو الخاصة بقسم معين.",
    "Publish New Academic Announcement": "نشر إعلان أكاديمي جديد",
    "Announcement Title": "عنوان الإعلان",
    "Announcement Message Body": "محتوى رسالة الإعلان",
    "Select Target Audience": "اختر الجمهور المستهدف",
    "Publish Memo": "نشر المذكرة",
    "Recent Announcements": "الإعلانات الأخيرة",

    // Profile Page
    "Academic Profile Ledger": "سجل الملف الأكاديمي",
    "Full Name": "الاسم الكامل",
    "Phone Number": "رقم الهاتف",
    "Country of Origin": "بلد المنشأ",
    "Academic Register Status": "حالة السجل الأكاديمي",
    "Student Representative Status": "حالة ممثل الطلاب",
    "Update Profile Info": "تحديث معلومات الملف الشخصي",
    "Representative": "ممثل الطلاب",
    "Ordinary Student": "طالب عادي",
    "Administrator": "مسؤول النظام",

    // Admin panel page
    "National Institute System Administration Panel": "لوحة إدارة نظام المعهد الوطني",
    "Manage administrators, create student entries, and view active sessions.": "إدارة المسؤولين، وإنشاء قيود الطلاب، وعرض الجلسات النشطة.",
    "Create Student Directory Entry": "إنشاء قيد في دليل الطلاب",
    "Login Code Accent (e.g. STU999)": "رمز الدخول المخصص (مثال: STU999)",
    "Generate Entry": "إنشاء القيد",
    "System Administrators": "مسؤولو النظام",
    "Add New Administrator": "إضافة مسؤول جديد",
    "Admin Name": "اسم المسؤول",
    "Admin Login Code": "رمز دخول المسؤول",
    "Create Admin": "إنشاء مسؤول",
    "Active Student Register": "سجل الطلاب النشط",
    "Toggle Rep": "تبديل الممثل",
    "Delete": "حذف",
    "Change Status": "تغيير الحالة",
    "Switch": "تبديل",
    "Refresh Audits": "تحديث السجلات",
    "Administrative Security Audit": "التدقيق الأمني الإداري",
    "Review absolute system operation and access records, ensuring academic and user transparency.": "مراجعة العمليات الكاملة للنظام وسجلات الوصول، لضمان الشفافية الأكاديمية.",
    "Log ID": "معرف السجل",
    "User Actor": "المستخدم الفاعل",
    "Portal Role": "دور البوابة",
    "Action Performed": "الإجراء المنفذ",
    "Timestamp (UTC)": "الطابع الزمني (UTC)",

    // General terms
    "Success": "نجاح",
    "Error": "خطأ",
    "Language": "اللغة",
    "Dark Mode": "الوضع الداكن",
    "Light Mode": "الوضع الفاتح",
    "Retrieving security logs...": "جاري جلب سجلات الأمان...",
    "Retrieving system configurations...": "جاري جلب تكوينات النظام...",
    "National Institute Portal Authentication...": "مصادقة بوابة المعهد الوطني...",
    "Aggregating telemetry parameters...": "جاري تجميع المعلمات التحليلية...",

    // Department Names
    "Information Technology": "تكنولوجيا المعلومات",
    "Medical Assistant": "مساعد طبي",
    "Accounting": "المحاسبة",
    "Pharmacy": "الصيدلة",
    "Business Administration": "إدارة الأعمال",

    // Academic Years
    "Year 1": "السنة الأولى",
    "Year 2": "السنة الثانية",
    "Year 3": "السنة الثالثة",
    "Year 4": "السنة الرابعة",
    "All Years": "كل السنوات",
    "All Departments": "كل الأقسام"
  }
};

window.App = {
  theme: "light",
  lang: "en",

  init() {
    this.setupLang();
    this.setupTheme();
    this.setupLoading();
    this.setupResponsiveSidebar();
    this.setupTranslationObserver();
  },

  // Language System
  setupLang() {
    const savedLang = localStorage.getItem("university_lang") || "en";
    this.setLang(savedLang);
  },

  setLang(lang) {
    this.lang = lang;
    localStorage.setItem("university_lang", lang);
    document.documentElement.setAttribute("lang", lang);
    if (lang === "ar") {
      document.documentElement.setAttribute("dir", "rtl");
    } else {
      document.documentElement.setAttribute("dir", "ltr");
    }
  },

  toggleLang() {
    const nextLang = this.lang === "en" ? "ar" : "en";
    this.setLang(nextLang);
    window.location.reload();
  },

  t(text) {
    if (this.lang === "ar" && window.Translations.ar[text]) {
      return window.Translations.ar[text];
    }
    return text;
  },

  translatePage(container = document.body) {
    if (!container || this.lang !== "ar") return;

    // Translate text nodes recursively
    const walk = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
    let node;
    const toReplace = [];
    while (node = walk.nextNode()) {
      const text = node.nodeValue.trim();
      if (text && window.Translations.ar[text]) {
        toReplace.push({ node, text, replacement: window.Translations.ar[text] });
      }
    }
    toReplace.forEach(({ node, text, replacement }) => {
      node.nodeValue = node.nodeValue.replace(text, replacement);
    });

    // Translate placeholders
    container.querySelectorAll("[placeholder]").forEach(el => {
      const ph = el.getAttribute("placeholder");
      if (ph && window.Translations.ar[ph]) {
        el.setAttribute("placeholder", window.Translations.ar[ph]);
      }
    });

    // Translate option elements
    container.querySelectorAll("option").forEach(el => {
      const txt = el.textContent.trim();
      if (txt && window.Translations.ar[txt]) {
        el.textContent = window.Translations.ar[txt];
      }
    });
  },

  setupTranslationObserver() {
    if (this.lang !== "ar") return;

    this.observer = new MutationObserver((mutations) => {
      this.observer.disconnect();
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            this.translatePage(node);
          } else if (node.nodeType === Node.TEXT_NODE) {
            const text = node.nodeValue.trim();
            if (text && window.Translations.ar[text]) {
              node.nodeValue = node.nodeValue.replace(text, window.Translations.ar[text]);
            }
          }
        });
      });
      this.observer.observe(document.body, { childList: true, subtree: true });
    });

    this.observer.observe(document.body, { childList: true, subtree: true });
    this.translatePage(document.body);
  },

  // Toast System
  showToast(message, type = "info") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `custom-toast toast-${type}`;

    let iconClass = "fa-info-circle";
    if (type === "success") iconClass = "fa-check-circle";
    if (type === "warning") iconClass = "fa-exclamation-triangle";
    if (type === "danger") iconClass = "fa-exclamation-circle";

    toast.innerHTML = `
      <i class="fa-solid ${iconClass}"></i>
      <div class="toast-body-text" style="flex-grow:1;">${this.t(message)}</div>
      <button class="btn-close" style="background:none; border:none; color:inherit; font-size: 0.85rem; cursor:pointer;" onclick="this.parentElement.remove()">
        <i class="fa-solid fa-xmark"></i>
      </button>
    `;

    container.appendChild(toast);

    // Auto dismiss
    setTimeout(() => {
      toast.classList.add("hide");
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  },

  // Setup Theme Support
  setupTheme() {
    const savedTheme = localStorage.getItem("university_theme") || "light";
    this.setTheme(savedTheme);
  },

  setTheme(theme) {
    this.theme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("university_theme", theme);

    // Sync theme buttons if visible
    const themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
      const icon = themeBtn.querySelector("i");
      if (theme === "dark") {
        icon.className = "fa-solid fa-sun";
      } else {
        icon.className = "fa-solid fa-moon";
      }
    }
  },

  toggleTheme() {
    this.setTheme(this.theme === "light" ? "dark" : "light");
  },

  // Loading Screen Overlay
  setupLoading() {
    const loader = document.getElementById("loading-overlay");
    if (loader) {
      // Hide loader once DOM is loaded completely
      window.addEventListener("load", () => {
        loader.classList.add("hidden");
      });
      // Fallback
      setTimeout(() => {
        loader.classList.add("hidden");
      }, 800);
    }
  },

  showLoading() {
    const loader = document.getElementById("loading-overlay");
    if (loader) {
      loader.classList.remove("hidden");
    }
  },

  hideLoading() {
    const loader = document.getElementById("loading-overlay");
    if (loader) {
      loader.classList.add("hidden");
    }
  },

  // Responsive Hamburger menu
  setupResponsiveSidebar() {
    const toggleBtn = document.getElementById("hamburger-toggle");
    const sidebar = document.querySelector(".sidebar");
    const overlay = document.querySelector(".sidebar-overlay");

    if (toggleBtn && sidebar && overlay) {
      toggleBtn.addEventListener("click", () => {
        sidebar.classList.add("show");
        overlay.classList.add("show");
      });

      overlay.addEventListener("click", () => {
        sidebar.classList.remove("show");
        overlay.classList.remove("show");
      });
    }
  },

  // Centralized Navigation and Sidebar layouts injector
  injectCommonLayout(activePage, currentUser) {
    if (!currentUser) return;

    // 1. Inject Sidebar
    const sidebarContainer = document.getElementById("sidebar-container");
    if (sidebarContainer) {
      const isAdmin = currentUser.role === "Administrator";
      const isRep = currentUser.role === "Class Representative";

      sidebarContainer.innerHTML = `
        <div class="sidebar">
          <div class="sidebar-header">
            <div class="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center text-white font-bold" style="width: 32px; height: 32px; border-radius: 8px; background-color: #2563EB; display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-weight: 800;">N</div>
            <span class="text-white font-bold tracking-tight text-lg" style="color: #FFFFFF; font-size: 1.15rem; font-weight: 800; letter-spacing: -0.5px; margin-left: 8px; margin-right: 8px;">${this.t("National Institute Portal")}</span>
          </div>
          <ul class="sidebar-menu">
            <li class="sidebar-menu-item ${activePage === "dashboard" ? "active" : ""}">
              <a href="/pages/dashboard.html">
                <i class="fa-solid fa-chart-line"></i>
                <span>${this.t("Dashboard")}</span>
              </a>
            </li>
            ${
              isAdmin
                ? `
            <li class="sidebar-menu-item ${activePage === "students" ? "active" : ""}">
              <a href="/pages/students.html">
                <i class="fa-solid fa-user-graduate"></i>
                <span>${this.t("Manage Students")}</span>
              </a>
            </li>
            `
                : ""
            }
            <li class="sidebar-menu-item ${activePage === "materials" ? "active" : ""}">
              <a href="/pages/materials.html">
                <i class="fa-solid fa-book-open"></i>
                <span>${this.t("Study Materials")}</span>
              </a>
            </li>
            ${
              isAdmin || isRep
                ? `
            <li class="sidebar-menu-item ${activePage === "attendance" ? "active" : ""}">
              <a href="/pages/attendance.html">
                <i class="fa-solid fa-calendar-check"></i>
                <span>${this.t("Attendance")}</span>
              </a>
            </li>
            `
                : `
            <li class="sidebar-menu-item ${activePage === "attendance" ? "active" : ""}">
              <a href="/pages/attendance.html">
                <i class="fa-solid fa-clipboard-user"></i>
                <span>${this.t("My Attendance")}</span>
              </a>
            </li>
            `
            }
            <li class="sidebar-menu-item ${activePage === "notifications" ? "active" : ""}">
              <a href="/pages/notifications.html">
                <i class="fa-solid fa-bell"></i>
                <span>${this.t("Announcements")}</span>
              </a>
            </li>
            <li class="sidebar-menu-item ${activePage === "settings" ? "active" : ""}">
              <a href="/pages/settings.html">
                <i class="fa-solid fa-sliders"></i>
                <span>${this.t("Settings")}</span>
              </a>
            </li>
            ${
              isAdmin
                ? `
            <li class="sidebar-menu-item ${activePage === "admin-panel" ? "active" : ""}">
              <a href="/pages/admin-panel.html">
                <i class="fa-solid fa-shield-halved"></i>
                <span>${this.t("Admin Panel")}</span>
              </a>
            </li>
            `
                : ""
            }
          </ul>
          <div class="sidebar-footer">
            <div class="user-badge">
              <div class="user-badge-avatar">
                ${currentUser.fullName.charAt(0)}
              </div>
              <div class="user-badge-info" style="flex-grow:1; min-width:0; padding-left: 6px; padding-right: 6px;">
                <div class="user-badge-name">${currentUser.fullName}</div>
                <div class="user-badge-role">${this.t(currentUser.role)}</div>
              </div>
              <a href="#" id="logout-sidebar-btn" title="${this.t("Logout")}" style="color: var(--danger); font-size:1.1rem; padding-left: 4px;">
                <i class="fa-solid fa-right-from-bracket"></i>
              </a>
            </div>
          </div>
        </div>
        <div class="sidebar-overlay"></div>
      `;

      // Attach logout listener
      const logoutBtn = document.getElementById("logout-sidebar-btn");
      if (logoutBtn) {
        logoutBtn.addEventListener("click", (e) => {
          e.preventDefault();
          window.Auth.logout();
        });
      }
    }

    // 2. Inject Navbar
    const navbarContainer = document.getElementById("navbar-container");
    if (navbarContainer) {
      navbarContainer.innerHTML = `
        <div class="top-navbar">
          <div class="d-flex align-items-center gap-3">
            <button class="hamburger-btn" id="hamburger-toggle">
              <i class="fa-solid fa-bars"></i>
            </button>
            <div>
              <div class="text-uppercase font-weight-700 text-muted" style="font-size: 10px; font-weight: 700; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 2px;">
                ${this.t("Pages / ")} ${this.t(activePage)}
              </div>
              <h1 class="page-title text-capitalize" style="font-size: 1.15rem; font-weight: 800; color: var(--secondary); letter-spacing: -0.5px; margin: 0;">
                ${this.t(activePage)} ${this.t("Overview")}
              </h1>
            </div>
          </div>
          <div class="nav-actions">
            <!-- Language Toggler -->
            <button class="nav-icon-btn" id="lang-toggle-btn" style="display: flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-language"></i>
              <span style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase;">
                ${this.lang === "ar" ? "English" : "العربية"}
              </span>
            </button>
            <!-- Theme Toggler -->
            <button class="nav-icon-btn" id="theme-toggle-btn" title="${this.t("Toggle Theme")}">
              <i class="fa-solid ${this.theme === "dark" ? "fa-sun" : "fa-moon"}"></i>
            </button>
            <!-- Quick Profile Link -->
            <a href="/pages/student-profile.html" class="d-flex align-items-center gap-2 text-decoration-none" style="color: inherit;">
              <div class="user-badge-avatar" style="width:32px; height:32px; font-size: 0.8rem;">
                ${currentUser.fullName.charAt(0)}
              </div>
              <span class="d-none d-md-inline font-weight-500" style="font-size:0.9rem;">${this.t("My Profile")}</span>
            </a>
          </div>
        </div>
      `;

      // Bind theme toggler
      const themeToggle = document.getElementById("theme-toggle-btn");
      if (themeToggle) {
        themeToggle.addEventListener("click", () => {
          this.toggleTheme();
        });
      }

      // Bind language toggler
      const langToggle = document.getElementById("lang-toggle-btn");
      if (langToggle) {
        langToggle.addEventListener("click", () => {
          this.toggleLang();
        });
      }

      // Re-run sidebar toggler attachment
      this.setupResponsiveSidebar();
    }

    // Call translation initially for static layouts as fallback
    this.translatePage(document.body);
  }
};

document.addEventListener("DOMContentLoaded", () => {
  window.App.init();
});
