/**
 * Dashboard Controller
 * Aggregates analytical parameters and builds Canvas-based telemetry charts.
 */

window.Dashboard = {
  async init(currentUser) {
    // Show unauthorized toast if redirected from page guards
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "unauthorized") {
      window.App.showToast("Access Denied: You do not have permissions for that page.", "danger");
    }

    try {
      window.App.showLoading();
      
      // Parallel data fetching
      const [studentsRes, materialsRes, attendanceRes, notificationsRes, activitiesRes, settingsRes] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/materials"),
        fetch("/api/attendance"),
        fetch("/api/notifications"),
        currentUser.role === "Administrator" ? fetch("/api/activities") : Promise.resolve(null),
        fetch("/api/settings")
      ]);

      const studentsData = await studentsRes.json();
      const materialsData = await materialsRes.json();
      const attendanceData = await attendanceRes.json();
      const notificationsData = await notificationsRes.json();
      const activitiesData = activitiesRes ? await activitiesRes.json() : { activities: [] };
      const settingsData = await settingsRes.json();

      this.renderMetrics(studentsData, materialsData, attendanceData, notificationsData);
      this.renderRecentActivities(activitiesData.activities, currentUser);
      this.renderRecentStudents(studentsData.students, currentUser);
      this.renderRecentMaterials(materialsData.materials);
      
      // Render Charts
      this.renderCharts(studentsData.students, attendanceData.attendance);

      // System Status Indicator
      this.renderSystemStatus(settingsData.settings);

    } catch (err) {
      console.error("Failed to load dashboard metrics:", err);
      window.App.showToast("Error retrieving analytical metrics.", "danger");
    } finally {
      window.App.hideLoading();
    }
  },

  renderMetrics(studentsData, materialsData, attendanceData, notificationsData) {
    const students = studentsData.students || [];
    const materials = materialsData.materials || [];
    const notifications = notificationsData.notifications || [];

    // Count Metrics
    document.getElementById("metric-students-count").textContent = students.length;
    document.getElementById("metric-materials-count").textContent = materials.length;
    document.getElementById("metric-notifications-count").textContent = notifications.length;

    // Calc active representatives
    const reps = students.filter(s => s.isRepresentative && s.status === "Active").length;
    document.getElementById("metric-reps-count").textContent = reps;

    // Calc Today's Attendance rate
    const today = new Date().toISOString().split("T")[0];
    const todaySheets = (attendanceData.attendance || []).filter(a => a.date === today);
    let attendancePercentage = "N/A";
    if (todaySheets.length > 0) {
      let totalStudents = 0;
      let totalPresent = 0;
      todaySheets.forEach(sheet => {
        sheet.records.forEach(rec => {
          totalStudents++;
          if (rec.status === "Present" || rec.status === "Late") {
            totalPresent++;
          }
        });
      });
      if (totalStudents > 0) {
        attendancePercentage = Math.round((totalPresent / totalStudents) * 100) + "%";
      }
    }
    document.getElementById("metric-attendance-today").textContent = attendancePercentage;
  },

  renderRecentActivities(activities, currentUser) {
    const container = document.getElementById("recent-activities-list");
    if (!container) return;

    if (currentUser.role !== "Administrator") {
      // Hide section for non-admins
      const sec = document.getElementById("recent-activities-section");
      if (sec) sec.style.display = "none";
      return;
    }

    if (!activities || activities.length === 0) {
      container.innerHTML = `<li class="list-group-item text-center text-muted py-3">No recent activities.</li>`;
      return;
    }

    // Render last 5
    container.innerHTML = activities.slice(0, 5).map(act => {
      const timeStr = new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `
        <li class="list-group-item d-flex align-items-start gap-3 border-0 px-0 py-2">
          <div class="user-badge-avatar" style="width: 32px; height: 32px; flex-shrink: 0; font-size: 0.8rem; background-color: var(--secondary);">
            <i class="fa-solid fa-bolt"></i>
          </div>
          <div style="flex-grow:1; min-width:0;">
            <div style="font-size:0.88rem; font-weight: 500;">${act.action}</div>
            <div style="font-size:0.75rem; color: var(--text-muted);">${act.user} (${act.role})</div>
          </div>
          <span style="font-size:0.75rem; color: var(--text-muted); white-space:nowrap;">${timeStr}</span>
        </li>
      `;
    }).join("");
  },

  renderRecentStudents(students, currentUser) {
    const container = document.getElementById("recent-students-list");
    if (!container) return;

    if (!students || students.length === 0) {
      container.innerHTML = `<tr><td colspan="4" class="text-center text-muted">No students registered yet.</td></tr>`;
      return;
    }

    // Filter last 4
    const sorted = [...students].sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime());
    container.innerHTML = sorted.slice(0, 4).map(s => {
      const isRepresentative = s.isRepresentative ? `<span class="badge bg-primary ms-1" style="font-size: 0.65rem;">Rep</span>` : "";
      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="user-badge-avatar" style="width: 28px; height: 28px; font-size: 0.75rem;">
                ${s.fullName.charAt(0)}
              </div>
              <span class="font-weight-600">${s.fullName} ${isRepresentative}</span>
            </div>
          </td>
          <td>${s.department}</td>
          <td>${s.academicYear}</td>
          <td>
            <span class="${s.status === "Active" ? "badge-active" : "badge-inactive"}">${s.status}</span>
          </td>
        </tr>
      `;
    }).join("");
  },

  renderRecentMaterials(materials) {
    const container = document.getElementById("recent-materials-list");
    if (!container) return;

    if (!materials || materials.length === 0) {
      container.innerHTML = `<li class="list-group-item text-center text-muted py-3">No files available.</li>`;
      return;
    }

    container.innerHTML = materials.slice(-4).reverse().map(m => {
      let iconColor = "text-danger";
      let icon = "fa-file-pdf";
      if (m.fileType === "DOCX") { icon = "fa-file-word"; iconColor = "text-primary"; }
      if (m.fileType === "PPTX") { icon = "fa-file-powerpoint"; iconColor = "text-warning"; }

      return `
        <li class="list-group-item d-flex align-items-center justify-content-between border-0 px-0 py-2">
          <div class="d-flex align-items-center gap-3 min-width-0" style="flex-grow:1; min-width:0;">
            <i class="fa-solid ${icon} ${iconColor}" style="font-size: 1.4rem; flex-shrink: 0;"></i>
            <div class="text-truncate">
              <div style="font-size:0.88rem; font-weight: 500;" class="text-truncate">${m.title}</div>
              <div style="font-size:0.75rem; color: var(--text-muted);">${m.department} &bull; ${m.academicYear}</div>
            </div>
          </div>
          <span style="font-size:0.75rem; color: var(--text-muted); padding-left: 10px; flex-shrink: 0;">${m.fileSize}</span>
        </li>
      `;
    }).join("");
  },

  renderSystemStatus(settings) {
    const statusBox = document.getElementById("system-status-indicator");
    if (statusBox && settings) {
      statusBox.innerHTML = `
        <i class="fa-solid fa-circle-dot animate-pulse"></i>
        <span>System Status: ${settings.systemStatus || "Online"} &bull; ${settings.activeSemester || "Semester"}</span>
      `;
      if (settings.systemStatus === "Maintenance") {
        statusBox.className = "system-status-indicator maintenance";
      } else {
        statusBox.className = "system-status-indicator";
      }
    }
  },

  // Beautiful HTML5 Canvas Charts
  renderCharts(students, attendance) {
    const canvas = document.getElementById("deptChart");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Calc department student stats
    const depts = ["Information Technology", "Medical Assistant", "Accounting", "Pharmacy", "Business Administration"];
    const counts = depts.map(d => students.filter(s => s.department === d).length);

    // Setup High DPI Canvas
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = 200 * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = 200;

    // Draw grid
    ctx.clearRect(0, 0, w, h);
    
    // Draw horizontal guidelines
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || "#E2E8F0";
    ctx.lineWidth = 1;
    ctx.font = "10px Inter, sans-serif";
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || "#64748B";

    const maxCount = Math.max(...counts, 4);
    const steps = 4;

    for (let i = 0; i <= steps; i++) {
      const y = 30 + (i * (h - 70) / steps);
      const val = Math.round(maxCount - (i * maxCount / steps));
      
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(w - 20, y);
      ctx.stroke();

      ctx.fillText(val, 15, y + 4);
    }

    // Draw bars
    const barWidth = Math.min(40, (w - 70) / depts.length - 15);
    const startX = 60;
    const barSpacing = (w - 70) / depts.length;

    counts.forEach((count, idx) => {
      const barHeight = (count / maxCount) * (h - 70);
      const x = startX + (idx * barSpacing);
      const y = h - 40 - barHeight;

      // Draw elegant primary colored bar with rounded top corners
      ctx.fillStyle = "#2563EB";
      
      // Draw rounded rect
      ctx.beginPath();
      ctx.moveTo(x, y + barHeight);
      ctx.lineTo(x, y + 6);
      ctx.quadraticCurveTo(x, y, x + 6, y);
      ctx.lineTo(x + barWidth - 6, y);
      ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + 6);
      ctx.lineTo(x + barWidth, y + barHeight);
      ctx.closePath();
      ctx.fill();

      // Label below
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || "#64748B";
      ctx.save();
      ctx.translate(x + barWidth / 2, h - 25);
      ctx.rotate(-0.15);
      const deptName = window.App && window.App.t ? window.App.t(depts[idx]) : depts[idx];
      const shortLabel = deptName.length > 15 ? deptName.slice(0, 13) + "..." : deptName;
      ctx.textAlign = "center";
      ctx.fillText(shortLabel, 0, 10);
      ctx.restore();
    });
  }
};
