/**
 * Academic Materials Controller
 * Coordinates syllabus uploads, drag-and-drop hooks, catalog listings, and downloads.
 */

window.Materials = {
  allMaterials: [],
  selectedFile: null,

  async init(currentUser) {
    window.App.showLoading();
    this.renderUploadSection(currentUser);
    await this.fetchMaterials();
    this.setupListeners();
    window.App.hideLoading();
  },

  renderUploadSection(currentUser) {
    const uploadBox = document.getElementById("admin-upload-section");
    if (!uploadBox) return;

    if (currentUser.role !== "Administrator") {
      uploadBox.style.display = "none";
    } else {
      uploadBox.style.display = "block";
      this.setupDragAndDrop();
    }
  },

  async fetchMaterials() {
    try {
      const res = await fetch("/api/materials");
      if (res.ok) {
        const data = await res.json();
        this.allMaterials = data.materials || [];
        this.renderMaterialsGrid(this.allMaterials);
      } else {
        window.App.showToast("Failed to fetch academic catalog.", "danger");
      }
    } catch (err) {
      window.App.showToast("Database communication timeout.", "danger");
    }
  },

  renderMaterialsGrid(materials) {
    const container = document.getElementById("materials-grid");
    if (!container) return;

    if (materials.length === 0) {
      container.innerHTML = `
        <div class="col-12 text-center py-5 text-muted glass-card">
          <i class="fa-solid fa-folder-open d-block mb-3" style="font-size: 2.5rem; color: var(--text-muted); opacity:0.5;"></i>
          <h5>No academic materials published yet.</h5>
          <p style="font-size:0.88rem;">Materials matching your department and academic year will display here.</p>
        </div>
      `;
      return;
    }

    const isAdmin = window.currentUser?.role === "Administrator";

    container.innerHTML = materials.map(m => {
      let docIcon = "fa-file-pdf text-danger";
      let docClass = "border-danger";
      if (m.fileType === "DOCX") { docIcon = "fa-file-word text-primary"; docClass = "border-primary"; }
      if (m.fileType === "PPTX") { docIcon = "fa-file-powerpoint text-warning"; docClass = "border-warning"; }

      return `
        <div class="col-md-6 col-lg-4 animate-fade-in">
          <div class="rounded-card h-100 d-flex flex-column justify-content-between p-4" style="border-top: 4px solid var(--primary);">
            <div>
              <div class="d-flex align-items-center justify-content-between mb-3">
                <i class="fa-solid ${docIcon}" style="font-size: 2rem;"></i>
                <span class="badge bg-secondary-subtle text-secondary" style="font-size: 0.75rem; font-weight: 600;">${m.fileType}</span>
              </div>
              <h5 class="font-weight-700 mb-2 text-truncate-2" title="${m.title}">${m.title}</h5>
              <div style="font-size: 0.8rem; color: var(--text-muted);" class="mb-3">
                <div><i class="fa-solid fa-folder me-1"></i> ${m.department}</div>
                <div><i class="fa-solid fa-layer-group me-1"></i> ${m.academicYear}</div>
                <div class="text-truncate mt-1"><i class="fa-solid fa-user me-1"></i> Publisher: ${m.uploadedBy}</div>
              </div>
            </div>
            <div>
              <div class="d-flex align-items-center justify-content-between mb-3 border-top pt-2">
                <span style="font-size: 0.75rem; color: var(--text-muted);"><i class="fa-solid fa-circle-info me-1"></i> ${m.fileSize}</span>
                <span style="font-size: 0.75rem; color: var(--text-muted);">${new Date(m.uploadedDate).toLocaleDateString()}</span>
              </div>
              <div class="d-flex gap-2">
                <button class="btn btn-sm btn-primary-custom w-100 d-flex align-items-center justify-content-center gap-2" onclick="window.Materials.downloadFile('${m.id}', '${m.fileName}')">
                  <i class="fa-solid fa-download"></i> <span>Download</span>
                </button>
                ${
                  isAdmin
                    ? `
                <button class="btn btn-sm btn-outline-danger" onclick="window.Materials.deleteFile('${m.id}')" title="Delete Material">
                  <i class="fa-solid fa-trash"></i>
                </button>
                `
                    : ""
                }
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");
  },

  setupListeners() {
    // Dropdown Filters
    const deptFilter = document.getElementById("material-dept-filter");
    const yearFilter = document.getElementById("material-year-filter");
    const searchInput = document.getElementById("material-search");

    const filterCatalog = () => {
      const dept = deptFilter ? deptFilter.value : "";
      const year = yearFilter ? yearFilter.value : "";
      const q = searchInput ? searchInput.value.toLowerCase().trim() : "";

      const filtered = this.allMaterials.filter(m => {
        const matchesDept = !dept || m.department === dept;
        const matchesYear = !year || m.academicYear === year;
        const matchesQuery = !q || m.title.toLowerCase().includes(q) || m.fileName.toLowerCase().includes(q);
        return matchesDept && matchesYear && matchesQuery;
      });

      this.renderMaterialsGrid(filtered);
    };

    if (deptFilter) deptFilter.addEventListener("change", filterCatalog);
    if (yearFilter) yearFilter.addEventListener("change", filterCatalog);
    if (searchInput) searchInput.addEventListener("input", filterCatalog);

    // Form uploader submit handler
    const form = document.getElementById("material-upload-form");
    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        await this.uploadMaterial();
      });
    }
  },

  setupDragAndDrop() {
    const dropzone = document.getElementById("upload-dropzone");
    const fileInput = document.getElementById("file-input");
    const label = document.getElementById("dropzone-label");

    if (!dropzone || !fileInput) return;

    // Trigger select file click
    dropzone.addEventListener("click", () => fileInput.click());

    fileInput.addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        this.handleFileSelected(e.target.files[0]);
      }
    });

    // Drag events
    ["dragenter", "dragover"].forEach(eventName => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
      }, false);
    });

    ["dragleave", "drop"].forEach(eventName => {
      dropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
      }, false);
    });

    dropzone.addEventListener("drop", (e) => {
      const dt = e.dataTransfer;
      if (dt.files.length > 0) {
        this.handleFileSelected(dt.files[0]);
      }
    });
  },

  handleFileSelected(file) {
    this.selectedFile = file;
    const label = document.getElementById("dropzone-label");
    const icon = document.querySelector("#upload-dropzone i");
    
    // Auto-detect extension to assign FileType select fields
    const ext = file.name.split(".").pop().toUpperCase();
    const typeSelect = document.getElementById("material-type");
    if (typeSelect) {
      if (["PDF", "DOCX", "PPTX"].includes(ext)) {
        typeSelect.value = ext;
      }
    }

    if (label) {
      label.innerHTML = `
        <span class="font-weight-600 d-block text-success">${file.name}</span>
        <span style="font-size:0.75rem; color: var(--text-muted);">${(file.size / (1024 * 1024)).toFixed(2)} MB</span>
      `;
    }
    if (icon) {
      icon.className = "fa-solid fa-file-circle-check text-success";
    }
  },

  async uploadMaterial() {
    const title = document.getElementById("material-title").value.trim();
    const type = document.getElementById("material-type").value;
    const dept = document.getElementById("material-dept").value;
    const year = document.getElementById("material-year").value;

    if (!title || !type || !dept || !year || !this.selectedFile) {
      window.App.showToast("Please fill all metadata fields and choose a file.", "warning");
      return;
    }

    // Mock payload
    const payload = {
      title,
      fileType: type,
      fileName: this.selectedFile.name,
      fileSize: (this.selectedFile.size / (1024 * 1024)).toFixed(1) + " MB",
      department: dept,
      academicYear: year
    };

    try {
      window.App.showLoading();
      const res = await fetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        window.App.showToast("Syllabus uploaded and categorized successfully.", "success");
        
        // Reset Form
        document.getElementById("material-upload-form").reset();
        this.selectedFile = null;
        
        // Restore dropzone label
        const label = document.getElementById("dropzone-label");
        const icon = document.querySelector("#upload-dropzone i");
        if (label) label.textContent = "Drag and drop academic file here or click to browse (PDF, DOCX, PPTX)";
        if (icon) icon.className = "fa-solid fa-cloud-arrow-up";

        // Refresh list
        await this.fetchMaterials();
      } else {
        window.App.showToast("Failed to upload material.", "danger");
      }
    } catch (err) {
      window.App.showToast("Server connection error.", "danger");
    } finally {
      window.App.hideLoading();
    }
  },

  async deleteFile(id) {
    if (!confirm("Are you sure you want to permanently remove this material from the catalog?")) {
      return;
    }

    try {
      window.App.showLoading();
      const res = await fetch(`/api/materials/${id}`, { method: "DELETE" });
      if (res.ok) {
        window.App.showToast("Material deleted successfully.", "success");
        await this.fetchMaterials();
      } else {
        window.App.showToast("Failed to delete material.", "danger");
      }
    } catch (err) {
      window.App.showToast("Communication error.", "danger");
    } finally {
      window.App.hideLoading();
    }
  },

  downloadFile(id, fileName) {
    window.App.showToast(`Starting download: ${fileName}`, "success");
    
    // Simulate real browser downloads trigger
    const link = document.createElement("a");
    link.href = "#";
    link.style.display = "none";
    document.body.appendChild(link);
    
    // Mock the download of a test blob file representation
    const blob = new Blob([`Mock University Course Syllabus File content for: ${fileName}`], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = fileName;
    link.click();
    
    setTimeout(() => {
      URL.revokeObjectURL(url);
      link.remove();
    }, 100);
  }
};
