/**
 * Attendance Registry Controller
 * Manages daily logs, representative filters, submit events, exportable CSVs, and student timelines.
 */

window.Attendance = {
  allStudents: [],
  attendanceRecords: [],
  selectedDate: new Date().toISOString().split("T")[0],

  async init(currentUser) {
    window.App.showLoading();
    
    // Default today's date input
    const dateInput = document.getElementById("attendance-date");
    if (dateInput) {
      dateInput.value = this.selectedDate;
    }

    if (currentUser.role === "Administrator" || currentUser.role === "Class Representative") {
      await this.initManagement(currentUser);
    } else {
      await this.initStudentSummary(currentUser);
    }

    window.App.hideLoading();
  },

  // Management UI (Admins & Class Reps)
  async initManagement(currentUser) {
    const filterSec = document.getElementById("management-filter-section");
    if (filterSec) filterSec.style.display = "block";

    const stdSec = document.getElementById("student-attendance-section");
    if (stdSec) stdSec.style.display = "none";

    try {
      const [studentsRes, attendanceRes] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/attendance")
      ]);

      const stdData = await studentsRes.json();
      const attData = await attendanceRes.json();

      this.allStudents = stdData.students || [];
      this.attendanceRecords = attData.attendance || [];

      this.setupSelectors(currentUser);
      this.setupListeners(currentUser);
      this.loadAttendanceSheet(currentUser);

    } catch (err) {
      window.App.showToast("Failed to load attendance registries.", "danger");
    }
  },

  setupSelectors(currentUser) {
    const deptSelect = document.getElementById("attendance-dept-filter");
    const yearSelect = document.getElementById("attendance-year-filter");

    if (currentUser.role === "Class Representative") {
      // Reps can only view/edit their own assigned department & year
      if (deptSelect) {
        deptSelect.value = currentUser.department;
        deptSelect.disabled = true;
      }
      if (yearSelect) {
        yearSelect.value = currentUser.academicYear;
        yearSelect.disabled = true;
      }
    }
  },

  setupListeners(currentUser) {
    const deptSelect = document.getElementById("attendance-dept-filter");
    const yearSelect = document.getElementById("attendance-year-filter");
    const dateInput = document.getElementById("attendance-date");

    const refreshHandler = () => {
      this.selectedDate = dateInput ? dateInput.value : new Date().toISOString().split("T")[0];
      this.loadAttendanceSheet(currentUser);
    };

    if (deptSelect) deptSelect.addEventListener("change", refreshHandler);
    if (yearSelect) yearSelect.addEventListener("change", refreshHandler);
    if (dateInput) dateInput.addEventListener("change", refreshHandler);

    // Form submission
    const form = document.getElementById("attendance-registry-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        await this.submitAttendance(currentUser);
      });
    }
  },

  loadAttendanceSheet(currentUser) {
    const dept = document.getElementById("attendance-dept-filter").value;
    const year = document.getElementById("attendance-year-filter").value;
    const tbody = document.getElementById("attendance-table-body");

    if (!tbody) return;

    if (!dept || !year) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">Please select a Department and Academic Year.</td></tr>`;
      return;
    }

    // Filter students belonging to this class
    const classStudents = this.allStudents.filter(s => s.department === dept && s.academicYear === year && s.status === "Active");

    if (classStudents.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">No active students registered for this class.</td></tr>`;
      return;
    }

    // Check if there's an existing sheet in database for this date
    const existingSheet = this.attendanceRecords.find(
      a => a.date === this.selectedDate && a.department === dept && a.academicYear === year
    );

    tbody.innerHTML = classStudents.map((s, idx) => {
      // Find previous status if any
      let currentStatus = "Present"; // default
      if (existingSheet) {
        const rec = existingSheet.records.find(r => r.studentId === s.id);
        if (rec) currentStatus = rec.status;
      }

      return `
        <tr class="align-middle">
          <td><span class="font-weight-600">${s.id}</span></td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="user-badge-avatar" style="width: 28px; height: 28px; font-size: 0.75rem;">
                ${s.fullName.charAt(0)}
              </div>
              <span class="font-weight-600">${s.fullName}</span>
            </div>
            <input type="hidden" name="studentId[${idx}]" value="${s.id}">
          </td>
          <td>
            <div class="d-flex gap-3">
              <label class="d-flex align-items-center gap-1" style="cursor: pointer;">
                <input type="radio" name="status[${idx}]" value="Present" ${currentStatus === "Present" ? "checked" : ""}> 
                <span>Present</span>
              </label>
              <label class="d-flex align-items-center gap-1 text-danger" style="cursor: pointer;">
                <input type="radio" name="status[${idx}]" value="Absent" ${currentStatus === "Absent" ? "checked" : ""}> 
                <span>Absent</span>
              </label>
              <label class="d-flex align-items-center gap-1 text-warning" style="cursor: pointer;">
                <input type="radio" name="status[${idx}]" value="Late" ${currentStatus === "Late" ? "checked" : ""}> 
                <span>Late</span>
              </label>
            </div>
          </td>
        </tr>
      `;
    }).join("");

    // Display submittor details
    const metaContainer = document.getElementById("attendance-submit-meta");
    if (metaContainer) {
      if (existingSheet) {
        metaContainer.innerHTML = `
          <i class="fa-solid fa-circle-check text-success"></i> 
          <span>Last updated by ${existingSheet.submittedBy} on ${new Date(existingSheet.submittedDate).toLocaleString()}</span>
        `;
      } else {
        metaContainer.innerHTML = `<i class="fa-solid fa-circle-info text-muted"></i> <span>No register submitted yet for this date.</span>`;
      }
    }
  },

  async submitAttendance(currentUser) {
    const dept = document.getElementById("attendance-dept-filter").value;
    const year = document.getElementById("attendance-year-filter").value;
    const tbody = document.getElementById("attendance-table-body");

    const rows = tbody.querySelectorAll("tr");
    if (rows.length === 0 || rows[0].querySelector("td").textContent.includes("No active students")) {
      window.App.showToast("Cannot submit an empty attendance registry.", "warning");
      return;
    }

    const records = [];
    rows.forEach((row, idx) => {
      const studentId = row.querySelector(`input[name="studentId[${idx}]"]`).value;
      const status = row.querySelector(`input[name="status[${idx}]"]:checked`).value;
      records.push({ studentId, status });
    });

    const payload = {
      date: this.selectedDate,
      department: dept,
      academicYear: year,
      records
    };

    try {
      window.App.showLoading();
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        window.App.showToast("Daily register submitted successfully.", "success");
        // Reload locally
        const newRecord = await res.json();
        const existingIdx = this.attendanceRecords.findIndex(
          a => a.date === this.selectedDate && a.department === dept && a.academicYear === year
        );
        if (existingIdx !== -1) {
          this.attendanceRecords[existingIdx] = newRecord.attendance;
        } else {
          this.attendanceRecords.push(newRecord.attendance);
        }
        this.loadAttendanceSheet(currentUser);
      } else {
        window.App.showToast("Failed to save registry logs.", "danger");
      }
    } catch (err) {
      window.App.showToast("Server communication error.", "danger");
    } finally {
      window.App.hideLoading();
    }
  },

  // Student Timeline View (Personal logs)
  async initStudentSummary(currentUser) {
    const filterSec = document.getElementById("management-filter-section");
    if (filterSec) filterSec.style.display = "none";

    const stdSec = document.getElementById("student-attendance-section");
    if (stdSec) stdSec.style.display = "block";

    try {
      const res = await fetch("/api/attendance");
      if (res.ok) {
        const data = await res.json();
        const logs = data.personalAttendance || [];
        this.renderStudentTimeline(logs);
      } else {
        window.App.showToast("Failed to retrieve attendance history.", "danger");
      }
    } catch (err) {
      window.App.showToast("Connection to attendance database timed out.", "danger");
    }
  },

  renderStudentTimeline(logs) {
    const presentCount = logs.filter(l => l.status === "Present").length;
    const lateCount = logs.filter(l => l.status === "Late").length;
    const absentCount = logs.filter(l => l.status === "Absent").length;
    const total = logs.length;

    // Set numbers
    document.getElementById("stu-total-days").textContent = total;
    document.getElementById("stu-present-days").textContent = presentCount;
    document.getElementById("stu-late-days").textContent = lateCount;
    document.getElementById("stu-absent-days").textContent = absentCount;

    const pct = total > 0 ? Math.round(((presentCount + (lateCount * 0.5)) / total) * 100) : 100;
    document.getElementById("stu-attendance-rate").textContent = pct + "%";

    const timelineContainer = document.getElementById("student-attendance-timeline");
    if (!timelineContainer) return;

    if (logs.length === 0) {
      timelineContainer.innerHTML = `<div class="text-center text-muted py-4">No attendance logs found in your records.</div>`;
      return;
    }

    timelineContainer.innerHTML = logs.reverse().map(l => {
      let icon = "fa-circle-check text-success";
      let statusText = "Present";
      let bgClass = "bg-success-soft";
      if (l.status === "Absent") {
        icon = "fa-circle-xmark text-danger";
        statusText = "Absent";
        bgClass = "bg-danger-soft";
      } else if (l.status === "Late") {
        icon = "fa-clock text-warning";
        statusText = "Late";
        bgClass = "bg-warning-soft";
      }

      return `
        <div class="d-flex justify-content-between align-items-center border-bottom py-3">
          <div class="d-flex align-items-center gap-3">
            <div class="p-2 rounded-circle d-flex align-items-center justify-content-center ${bgClass}" style="width:36px; height:36px;">
              <i class="fa-solid ${icon}"></i>
            </div>
            <div>
              <span class="font-weight-600 d-block">${new Date(l.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span style="font-size:0.75rem; color: var(--text-muted);">Daily lecture attendance check</span>
            </div>
          </div>
          <span class="badge ${l.status === "Present" ? "bg-success-subtle text-success" : l.status === "Absent" ? "bg-danger-subtle text-danger" : "bg-warning-subtle text-warning"}" style="padding: 0.4rem 0.8rem;">
            ${statusText}
          </span>
        </div>
      `;
    }).join("");
  },

  // Export class register to CSV report
  exportRegisterToCSV() {
    const dept = document.getElementById("attendance-dept-filter").value;
    const year = document.getElementById("attendance-year-filter").value;

    if (!dept || !year) {
      window.App.showToast("Please select a class to generate export reports.", "warning");
      return;
    }

    const classStudents = this.allStudents.filter(s => s.department === dept && s.academicYear === year);
    if (classStudents.length === 0) {
      window.App.showToast("No active students to export in this class.", "warning");
      return;
    }

    // Collect sheet dates
    const sheets = this.attendanceRecords.filter(a => a.department === dept && a.academicYear === year);
    const dates = [...new Set(sheets.map(s => s.date))].sort();

    // Compile Headers
    let csvContent = "data:text/csv;charset=utf-8,Student ID,Full Name," + dates.join(",") + "\n";

    // Complie Rows
    classStudents.forEach(s => {
      let row = `"${s.id}","${s.fullName}"`;
      dates.forEach(d => {
        const sheet = sheets.find(sh => sh.date === d);
        let status = "N/A";
        if (sheet) {
          const rec = sheet.records.find(r => r.studentId === s.id);
          if (rec) status = rec.status;
        }
        row += `,"${status}"`;
      });
      csvContent += row + "\n";
    });

    // Create Download Link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Attendance_Report_${dept.replace(/ /g, "_")}_${year.replace(/ /g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.App.showToast("CSV Attendance report exported successfully.", "success");
  },

  // Standard window print trigger
  printReport() {
    window.print();
  }
};
