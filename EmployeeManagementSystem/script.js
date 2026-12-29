const STORAGE_KEY = "peopledesk_employees_v1";
const PAGE_SIZE = 10;
const departments = ["Engineering", "Human Resources", "Finance", "Marketing", "Sales", "Operations", "Customer Support", "Design", "IT", "Legal"];
const firstNames = ["Aarav","Aditi","Akash","Ananya","Arjun","Diya","Ishaan","Kavya","Kiran","Meera","Neha","Nikhil","Priya","Rahul","Riya","Rohan","Saanvi","Sahil","Sneha","Varun","Vikram","Anil","Pooja","Suresh","Divya","Manoj","Ira","Kabir"];
const lastNames = ["Sharma","Reddy","Kumar","Patel","Singh","Rao","Gupta","Nair","Verma","Mehta","Das","Iyer","Joshi","Khan","Mishra","Pillai","Kapoor","Naidu"];
const roles = {
  "Engineering": ["Software Engineer","Frontend Developer","Backend Developer","QA Engineer"],
  "Human Resources": ["HR Executive","Recruiter","HR Manager"],
  "Finance": ["Accountant","Financial Analyst","Finance Manager"],
  "Marketing": ["Marketing Executive","Content Specialist","SEO Analyst"],
  "Sales": ["Sales Executive","Account Manager","Sales Manager"],
  "Operations": ["Operations Associate","Operations Manager","Process Analyst"],
  "Customer Support": ["Support Executive","Customer Success Associate"],
  "Design": ["UI Designer","UX Designer","Graphic Designer"],
  "IT": ["IT Support Engineer","System Administrator","Network Engineer"],
  "Legal": ["Legal Associate","Compliance Officer"]
};

const $ = (id) => document.getElementById(id);
let employees = loadEmployees();
let currentPage = 1;
let toastTimer;

function makeSeedEmployees() {
  return Array.from({ length: 110 }, (_, index) => {
    const number = index + 1;
    const first = firstNames[(index * 7 + 3) % firstNames.length];
    const last = lastNames[(index * 11 + 2) % lastNames.length];
    const department = departments[index % departments.length];
    const roleList = roles[department];
    const name = `${first} ${last}`;
    const joined = new Date(2019 + (index % 7), (index * 5) % 12, 1 + ((index * 3) % 27));
    const status = index % 13 === 0 ? "On Leave" : index % 17 === 0 ? "Inactive" : "Active";
    return {
      id: `EMP${String(number).padStart(3, "0")}`,
      name,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${number}@example.com`,
      phone: `+91 9${String(100000000 + number * 7919).slice(0, 9)}`,
      department,
      role: roleList[index % roleList.length],
      joinDate: joined.toISOString().slice(0, 10),
      status
    };
  });
}

function loadEmployees() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.warn("Could not read saved employee data:", error);
  }
  const seeded = makeSeedEmployees();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveEmployees() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase();
}

function formatDate(dateString) {
  if (!dateString) return "—";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
  });
}

function filteredEmployees() {
  const query = $("searchInput").value.trim().toLowerCase();
  const department = $("departmentFilter").value;
  const status = $("statusFilter").value;
  return employees.filter(employee => {
    const matchesQuery = [employee.name, employee.email, employee.id, employee.role, employee.department]
      .some(value => String(value || "").toLowerCase().includes(query));
    return matchesQuery && (!department || employee.department === department) && (!status || employee.status === status);
  });
}

function renderStats() {
  $("totalCount").textContent = employees.length;
  $("activeCount").textContent = employees.filter(employee => employee.status === "Active").length;
  $("leaveCount").textContent = employees.filter(employee => employee.status === "On Leave").length;
  $("departmentCount").textContent = new Set(employees.map(employee => employee.department)).size;
}

function renderDepartmentOptions() {
  const select = $("departmentFilter");
  const selected = select.value;
  const available = [...new Set(employees.map(employee => employee.department))].sort();
  select.innerHTML = '<option value="">All departments</option>' +
    available.map(department => `<option value="${escapeHTML(department)}">${escapeHTML(department)}</option>`).join("");
  select.value = available.includes(selected) ? selected : "";
}

function renderTable() {
  const filtered = filteredEmployees();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  $("employeeTableBody").innerHTML = visible.map(employee => {
    const statusClass = employee.status === "Active" ? "active" : employee.status === "On Leave" ? "leave" : "inactive";
    return `<tr>
      <td><div class="employee-cell"><span class="avatar">${escapeHTML(initials(employee.name))}</span><div><div class="employee-name">${escapeHTML(employee.name)}</div><div class="employee-email">${escapeHTML(employee.email)}</div></div></div></td>
      <td>${escapeHTML(employee.id)}</td>
      <td>${escapeHTML(employee.department)}</td>
      <td>${escapeHTML(employee.role)}</td>
      <td>${formatDate(employee.joinDate)}</td>
      <td><span class="status status-${statusClass}">${escapeHTML(employee.status)}</span></td>
      <td><div class="actions"><button class="action-button" data-action="edit" data-id="${escapeHTML(employee.id)}" aria-label="Edit ${escapeHTML(employee.name)}">Edit</button><button class="action-button delete" data-action="delete" data-id="${escapeHTML(employee.id)}" aria-label="Delete ${escapeHTML(employee.name)}">Delete</button></div></td>
    </tr>`;
  }).join("");

  $("emptyState").hidden = filtered.length !== 0;
  $("employeeTableBody").parentElement.hidden = filtered.length === 0;
  $("recordCount").textContent = `${filtered.length} record${filtered.length === 1 ? "" : "s"}`;
  $("pageInfo").textContent = filtered.length
    ? `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length} employees`
    : "No employees to display";
  $("pageNumber").textContent = `${currentPage} / ${totalPages}`;
  $("previousPage").disabled = currentPage === 1;
  $("nextPage").disabled = currentPage === totalPages;
  renderStats();
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function openModal(employee = null) {
  $("employeeForm").reset();
  $("formError").textContent = "";
  $("employeeRecordId").value = employee?.id || "";
  $("modalTitle").textContent = employee ? "Edit employee" : "Add employee";
  $("saveButton").textContent = employee ? "Save changes" : "Save employee";
  if (employee) {
    $("fullName").value = employee.name;
    $("email").value = employee.email;
    $("phone").value = employee.phone || "";
    $("department").value = employee.department;
    $("jobTitle").value = employee.role;
    $("joinDate").value = employee.joinDate;
    $("employeeStatus").value = employee.status;
  } else {
    $("joinDate").value = new Date().toISOString().slice(0, 10);
    $("employeeStatus").value = "Active";
  }
  $("modalBackdrop").hidden = false;
  $("fullName").focus();
}

function closeModal() {
  $("modalBackdrop").hidden = true;
}

function handleFormSubmit(event) {
  event.preventDefault();
  const recordId = $("employeeRecordId").value;
  const email = $("email").value.trim().toLowerCase();
  const duplicate = employees.find(employee => employee.email.toLowerCase() === email && employee.id !== recordId);
  if (duplicate) {
    $("formError").textContent = "An employee with this email address already exists.";
    $("email").focus();
    return;
  }

  const record = {
    id: recordId || `EMP${String(Date.now()).slice(-7)}`,
    name: $("fullName").value.trim(),
    email,
    phone: $("phone").value.trim(),
    department: $("department").value,
    role: $("jobTitle").value.trim(),
    joinDate: $("joinDate").value,
    status: $("employeeStatus").value
  };

  if (recordId) {
    employees = employees.map(employee => employee.id === recordId ? record : employee);
    showToast(`${record.name} updated successfully.`);
  } else {
    employees.unshift(record);
    showToast("Employee added successfully.");
  }
  saveEmployees();
  renderDepartmentOptions();
  currentPage = 1;
  renderTable();
  closeModal();
}

function handleTableAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const employee = employees.find(item => item.id === button.dataset.id);
  if (!employee) return;
  if (button.dataset.action === "edit") {
    openModal(employee);
  } else if (button.dataset.action === "delete") {
    const confirmed = window.confirm(`Delete ${employee.name} (${employee.id})? This cannot be undone.`);
    if (!confirmed) return;
    employees = employees.filter(item => item.id !== employee.id);
    saveEmployees();
    renderDepartmentOptions();
    renderTable();
    showToast("Employee record deleted.");
  }
}

function exportCSV() {
  const headers = ["Employee ID", "Name", "Email", "Phone", "Department", "Job Title", "Joining Date", "Status"];
  const rows = employees.map(employee => [
    employee.id, employee.name, employee.email, employee.phone, employee.department,
    employee.role, employee.joinDate, employee.status
  ]);
  const csv = [headers, ...rows].map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "employees.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Employee CSV exported.");
}

function init() {
  $("todayLabel").textContent = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  renderDepartmentOptions();
  renderTable();

  $("addEmployeeButton").addEventListener("click", () => openModal());
  $("closeModalButton").addEventListener("click", closeModal);
  $("cancelButton").addEventListener("click", closeModal);
  $("modalBackdrop").addEventListener("click", event => {
    if (event.target === $("modalBackdrop")) closeModal();
  });
  $("employeeForm").addEventListener("submit", handleFormSubmit);
  $("employeeTableBody").addEventListener("click", handleTableAction);
  $("searchInput").addEventListener("input", () => { currentPage = 1; renderTable(); });
  $("departmentFilter").addEventListener("change", () => { currentPage = 1; renderTable(); });
  $("statusFilter").addEventListener("change", () => { currentPage = 1; renderTable(); });
  $("previousPage").addEventListener("click", () => { currentPage--; renderTable(); });
  $("nextPage").addEventListener("click", () => { currentPage++; renderTable(); });
  $("clearFiltersButton").addEventListener("click", () => {
    $("searchInput").value = "";
    $("departmentFilter").value = "";
    $("statusFilter").value = "";
    currentPage = 1;
    renderTable();
  });
  $("exportButton").addEventListener("click", exportCSV);
  $("menuButton").addEventListener("click", () => $("sidebar").classList.toggle("open"));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !$("modalBackdrop").hidden) closeModal();
  });
}

document.addEventListener("DOMContentLoaded", init);
