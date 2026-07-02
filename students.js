/**
 * Students Management Controller
 * Handles student registration, details modification, status switches, and login code resets.
 */

window.Students = {
  allStudents: [],

  async init() {
    window.App.showLoading();
    // Initialize Phone number formatter on student form
    if (window.Auth && window.Auth.setupPhoneFormatters) {
      window.Auth.setupPhoneFormatters();
    }
    
    await this.fetchStudents();
    this.setupListeners();
    window.App.hideLoading();
  },

  async fetchStudents() {
    try {
      const response = await fetch("/api/students");
      if (response.ok) {
        const data = await response.json();
        this.allStudents = data.students || [];
        this.renderStudentsList(this.allStudents);
      } else {
        window.App.showToast("Failed to fetch students.", "danger");
      }
    } catch (err) {
      window.App.showToast("Could not contact the backend database.", "danger");
    }
  },

  renderStudentsList(students) {
    const tbody = document.getElementById("students-table-body");
    if (!tbody) return;

    if (students.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No student records match the filters.</td></tr>`;
      return;
    }

    tbody.innerHTML = students.map(s => {
      const isRepresentative = s.isRepresentative ? `<span class="badge bg-primary ms-1" style="font-size: 0.65rem;">Class Rep</span>` : "";
      return `
        <tr class="align-middle">
          <td><span class="font-weight-600 text-secondary">${s.id}</span></td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="user-badge-avatar" style="width: 32px; height: 32px; font-size: 0.8rem;">
                ${s.fullName.charAt(0)}
              </div>
              <div>
                <span class="font-weight-600">${s.fullName}</span> ${isRepresentative}
              </div>
            </div>
          </td>
          <td>
            <div style="font-size:0.9rem;">${s.phoneNumber}</div>
            <div style="font-size:0.75rem; color: var(--text-muted);">${s.countryName}</div>
          </td>
          <td><span style="font-size:0.9rem;">${s.department}</span></td>
          <td><span style="font-size:0.9rem;">${s.academicYear}</span></td>
          <td>
            <div class="form-check form-switch p-0" style="min-height: auto;">
              <input class="form-check-input ms-0" type="checkbox" role="switch" ${s.status === "Active" ? "checked" : ""} 
                onchange="window.Students.toggleStatus('${s.id}', this.checked)" style="cursor: pointer;">
            </div>
          </td>
          <td>
            <div class="d-flex gap-2">
              <button class="btn btn-sm btn-outline-secondary" onclick="window.Students.openEditModal('${s.id}')" title="Edit Student">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button class="btn btn-sm btn-outline-primary" onclick="window.Students.resetLoginCode('${s.id}')" title="Reset Login Code">
                <i class="fa-solid fa-key"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger" onclick="window.Students.deleteStudent('${s.id}')" title="Delete Student">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  setupListeners() {
    // Search listener
    const searchInput = document.getElementById("student-search");
    const deptFilter = document.getElementById("student-dept-filter");
    const yearFilter = document.getElementById("student-year-filter");

    const filterHandler = () => {
      const q = searchInput ? searchInput.value.toLowerCase().trim() : "";
      const dept = deptFilter ? deptFilter.value : "";
      const year = yearFilter ? yearFilter.value : "";

      const filtered = this.allStudents.filter(s => {
        const matchesQuery = s.fullName.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.phoneNumber.includes(q);
        const matchesDept = !dept || s.department === dept;
        const matchesYear = !year || s.academicYear === year;
        return matchesQuery && matchesDept && matchesYear;
      });

      this.renderStudentsList(filtered);
    };

    if (searchInput) searchInput.addEventListener("input", filterHandler);
    if (deptFilter) deptFilter.addEventListener("change", filterHandler);
    if (yearFilter) yearFilter.addEventListener("change", filterHandler);

    // Save student form listener
    const form = document.getElementById("student-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        await this.saveStudent();
      });
    }
  },

  openCreateModal() {
    document.getElementById("student-modal-title").textContent = "Add New Student";
    const form = document.getElementById("student-form");
    if (form) form.reset();
    document.getElementById("student-id-field").value = "";
    
    // Seed standard dial
    if (window.Auth && window.Auth.setupPhoneFormatters) {
      window.Auth.setupPhoneFormatters();
    }

    const modal = new bootstrap.Modal(document.getElementById("studentModal"));
    modal.show();
  },

  async openEditModal(studentId) {
    const student = this.allStudents.find(s => s.id === studentId);
    if (!student) return;

    document.getElementById("student-modal-title").textContent = "Modify Student Record";
    document.getElementById("student-id-field").value = student.id;
    document.getElementById("student-name-field").value = student.fullName;
    document.getElementById("country-select").value = student.countryCode;
    document.getElementById("phone-input").value = student.phoneNumber;
    document.getElementById("dept-select").value = student.department;
    document.getElementById("year-select").value = student.academicYear;
    document.getElementById("student-rep-check").checked = !!student.isRepresentative;

    const modal = new bootstrap.Modal(document.getElementById("studentModal"));
    modal.show();
  },

  async saveStudent() {
    const studentId = document.getElementById("student-id-field").value;
    const fullName = document.getElementById("student-name-field").value.trim();
    const countryCode = document.getElementById("country-select").value;
    const countryOption = document.getElementById("country-select").options[document.getElementById("country-select").selectedIndex];
    const countryName = countryOption ? countryOption.text.split("(")[0].trim() : "Unknown";
    const phoneNumber = document.getElementById("phone-input").value.trim();
    const department = document.getElementById("dept-select").value;
    const academicYear = document.getElementById("year-select").value;
    const isRepresentative = document.getElementById("student-rep-check").checked;

    if (!fullName || !phoneNumber || !department || !academicYear) {
      window.App.showToast("All fields are required.", "warning");
      return;
    }

    const payload = {
      fullName,
      countryCode,
      countryName,
      phoneNumber,
      department,
      academicYear,
      isRepresentative
    };

    try {
      window.App.showLoading();
      let res;
      if (studentId) {
        // Edit Mode
        res = await fetch(`/api/students/${studentId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        // Create Mode
        res = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      if (res.ok) {
        const data = await res.json();
        
        // Hide modal
        const modalElement = document.getElementById("studentModal");
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) modal.hide();

        window.App.showToast(studentId ? "Student profile updated." : "Student registered successfully.", "success");
        
        // Refresh
        await this.fetchStudents();

        // If newly created student, show credentials prompt
        if (!studentId && data.student && data.student.loginCode) {
          this.showCodeDialog(data.student.fullName, data.student.loginCode);
        }
      } else {
        const err = await res.json();
        window.App.showToast(err.error || "An error occurred.", "danger");
      }
    } catch (err) {
      window.App.showToast("Database connection timeout.", "danger");
    } finally {
      window.App.hideLoading();
    }
  },

  async toggleStatus(studentId, isChecked) {
    const status = isChecked ? "Active" : "Inactive";
    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        window.App.showToast(`Student status toggled to ${status}.`, "success");
        // Update local object status to sync search filter
        const s = this.allStudents.find(stu => stu.id === studentId);
        if (s) s.status = status;
      } else {
        window.App.showToast("Failed to alter student status.", "danger");
      }
    } catch (err) {
      window.App.showToast("Communication error.", "danger");
    }
  },

  async resetLoginCode(studentId) {
    if (!confirm("Are you sure you want to invalidate the current student login code and generate a new one?")) {
      return;
    }

    try {
      window.App.showLoading();
      const res = await fetch(`/api/students/${studentId}/reset-code`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        const student = this.allStudents.find(s => s.id === studentId);
        if (student) {
          student.loginCode = data.loginCode;
          this.showCodeDialog(student.fullName, data.loginCode);
        }
      } else {
        window.App.showToast("Failed to reset login credentials.", "danger");
      }
    } catch (err) {
      window.App.showToast("Backend connection timeout.", "danger");
    } finally {
      window.App.hideLoading();
    }
  },

  async deleteStudent(studentId) {
    if (!confirm("CRITICAL WARNING: Are you sure you want to permanently delete this student record? This operation is irreversible.")) {
      return;
    }

    try {
      window.App.showLoading();
      const res = await fetch(`/api/students/${studentId}`, { method: "DELETE" });
      if (res.ok) {
        window.App.showToast("Student database record removed.", "success");
        await this.fetchStudents();
      } else {
        window.App.showToast("Failed to delete student.", "danger");
      }
    } catch (err) {
      window.App.showToast("Communication failure.", "danger");
    } finally {
      window.App.hideLoading();
    }
  },

  showCodeDialog(fullName, code) {
    document.getElementById("code-display-name").textContent = fullName;
    document.getElementById("code-display-value").textContent = code;
    
    const modal = new bootstrap.Modal(document.getElementById("loginCodeDisplayModal"));
    modal.show();
  },

  copyLoginCode() {
    const code = document.getElementById("code-display-value").textContent;
    navigator.clipboard.writeText(code).then(() => {
      window.App.showToast("Login code copied to clipboard!", "success");
    }).catch(() => {
      window.App.showToast("Failed to copy automatically.", "warning");
    });
  }
};
