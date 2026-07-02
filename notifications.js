/**
 * Notifications Bulletin Controller
 * Aggregates and broadcasts announcements, providing admins with targeting controls.
 */

window.Notifications = {
  allNotifications: [],

  async init(currentUser) {
    window.App.showLoading();
    this.renderAnnouncementFormTrigger(currentUser);
    await this.fetchNotifications();
    window.App.hideLoading();
  },

  renderAnnouncementFormTrigger(currentUser) {
    const triggerBtn = document.getElementById("admin-notification-trigger");
    if (triggerBtn) {
      if (currentUser.role !== "Administrator") {
        triggerBtn.style.display = "none";
      } else {
        triggerBtn.style.display = "inline-flex";
        triggerBtn.addEventListener("click", () => this.openCreateModal());
      }
    }

    const form = document.getElementById("notification-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        await this.createAnnouncement();
      });
    }
  },

  async fetchNotifications() {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        this.allNotifications = data.notifications || [];
        this.renderNotificationsFeed(this.allNotifications);
      } else {
        window.App.showToast("Failed to retrieve bulletin feed.", "danger");
      }
    } catch (err) {
      window.App.showToast("Database communication timeout.", "danger");
    }
  },

  renderNotificationsFeed(notifications) {
    const feed = document.getElementById("notifications-feed");
    if (!feed) return;

    if (notifications.length === 0) {
      feed.innerHTML = `
        <div class="col-12 text-center py-5 text-muted glass-card">
          <i class="fa-solid fa-bullhorn d-block mb-3" style="font-size: 2.5rem; color: var(--text-muted); opacity: 0.5;"></i>
          <h5>No current announcements.</h5>
          <p style="font-size:0.88rem;">Important announcements and university memos will appear here.</p>
        </div>
      `;
      return;
    }

    feed.innerHTML = notifications.map(n => {
      const isTargeted = n.department !== "All" || n.academicYear !== "All";
      const targetBadge = isTargeted
        ? `<span class="badge bg-warning-subtle text-warning font-weight-500 mb-2 d-inline-block" style="font-size:0.75rem;">Targeted: ${n.department} (${n.academicYear})</span>`
        : `<span class="badge bg-success-subtle text-success font-weight-500 mb-2 d-inline-block" style="font-size:0.75rem;">Global Announcement</span>`;

      return `
        <div class="col-md-12 mb-3 animate-fade-in">
          <div class="rounded-card p-4 hover-lift">
            <div class="d-flex align-items-start justify-content-between flex-wrap gap-2 mb-2">
              <div>
                ${targetBadge}
                <h4 class="font-weight-700 text-secondary mb-1" style="font-size:1.15rem;">${n.title}</h4>
              </div>
              <span style="font-size:0.8rem; color: var(--text-muted);"><i class="fa-solid fa-clock me-1"></i> ${new Date(n.createdDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
            </div>
            <p class="mb-3" style="color: var(--text); font-size:0.95rem; line-height: 1.6; white-space: pre-line;">${n.content}</p>
            <div class="d-flex align-items-center justify-content-between border-top pt-3" style="font-size:0.8rem; color: var(--text-muted);">
              <span><i class="fa-solid fa-user me-1"></i> Posted by: <strong>${n.createdBy}</strong></span>
              <span class="d-none d-sm-inline"><i class="fa-solid fa-shield-halved me-1"></i> Registrar Operations</span>
            </div>
          </div>
        </div>
      `;
    }).join("");
  },

  openCreateModal() {
    const form = document.getElementById("notification-form");
    if (form) form.reset();

    const modal = new bootstrap.Modal(document.getElementById("notificationModal"));
    modal.show();
  },

  async createAnnouncement() {
    const title = document.getElementById("announce-title").value.trim();
    const content = document.getElementById("announce-content").value.trim();
    const department = document.getElementById("announce-dept").value;
    const academicYear = document.getElementById("announce-year").value;

    if (!title || !content) {
      window.App.showToast("Title and content are required.", "warning");
      return;
    }

    const payload = {
      title,
      content,
      department: department || "All",
      academicYear: academicYear || "All"
    };

    try {
      window.App.showLoading();
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        window.App.showToast("Announcement published on university bulletin board.", "success");
        
        // Hide Modal
        const modalElement = document.getElementById("notificationModal");
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) modal.hide();

        await this.fetchNotifications();
      } else {
        window.App.showToast("Failed to post announcement.", "danger");
      }
    } catch (err) {
      window.App.showToast("Backend connection timeout.", "danger");
    } finally {
      window.App.hideLoading();
    }
  }
};
