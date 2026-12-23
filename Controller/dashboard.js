(function () {
    "use strict";

    let currentUser = readCurrentUser();
    if (!currentUser) {
        window.location.replace("login.php");
        return;
    }

    // What this role may do: "edit", "view" or "none" for each section (sent from PHP, enforced again in api.php)
    let permissions = window.PERMISSIONS || {};
    function canView(section) { return (permissions[section] || "none") !== "none"; }
    function canEdit(section) { return permissions[section] === "edit"; }

    function readCurrentUser() {
        // window.CURRENT_USER is written into dashboard.php from the PHP session
        return window.CURRENT_USER || null;
    }

    function today(offset) {
        let date = new Date();
        date.setDate(date.getDate() + (offset || 0));
        let year = date.getFullYear();
        let month = String(date.getMonth() + 1).padStart(2, "0");
        let day = String(date.getDate()).padStart(2, "0");
        return year + "-" + month + "-" + day;
    }

    function makeId() {
        return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
    }

    let residents = [];

    let staff = [];

    let rooms = [];

    let checkups = [];

    let payments = [];

    let activity = [];

    let saveFailedShown = false;

    // AJAX (POST): send all records to api.php as JSON text.
    function saveAll() {
        if (!canEdit("activity")) return;   // this role cannot change anything
        let payload = {
            residents: residents,
            staff: staff,
            rooms: rooms,
            checkups: checkups,
            payments: payments,
            activity: activity
        };
        let xhttp = new XMLHttpRequest();
        xhttp.onreadystatechange = function () {
            if (this.readyState != 4 || this.status == 200) return;
            if (this.status == 401) {
                window.location.href = "login.php?expired=1";
                return;
            }
            if (!saveFailedShown) {
                saveFailedShown = true;
                alert("Could not save data to the database. Open the project through XAMPP (http://localhost/...), start Apache and MySQL, and run setup.php once.");
            }
        };
        xhttp.open("POST", "../Model/api.php", true);
        xhttp.setRequestHeader("Content-Type", "application/json");
        xhttp.send(JSON.stringify(payload));  
    }

   
    function loadFromServer(done) {
        let xhttp = new XMLHttpRequest();
        xhttp.onreadystatechange = function () {
            if (this.readyState != 4) return;
            if (this.status == 200) {
                try {
                    let data = JSON.parse(this.responseText);   // JSON text -> JavaScript object
                    if (Array.isArray(data.residents)) residents = data.residents;
                    if (Array.isArray(data.staff)) staff = data.staff;
                    if (Array.isArray(data.rooms)) rooms = data.rooms;
                    if (Array.isArray(data.checkups)) checkups = data.checkups;
                    if (Array.isArray(data.payments)) payments = data.payments;
                    if (Array.isArray(data.activity)) activity = data.activity;
                } catch (error) {
                    console.warn("Could not read the data sent by api.php:", error);
                }
            } else if (this.status == 401) {
                window.location.href = "login.php?expired=1";
                return;
            } else {
                alert("Could not load data from the database. Open the project through XAMPP (http://localhost/...), start Apache and MySQL, and run setup.php once.");
            }
            done();
        };
        xhttp.open("GET", "../Model/api.php", true);
        xhttp.send();
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
        });
    }

    function formatDate(value) {
        if (!value) return "—";
        let parts = String(value).split("-");
        if (parts.length !== 3) return escapeHtml(value);
        return parts[2] + "/" + parts[1] + "/" + parts[0];
    }

    function formatMoney(value) {
        return "৳" + Number(value || 0).toLocaleString("en-BD", { maximumFractionDigits: 2 });
    }

    function statusBadge(status) {
        let safeStatus = escapeHtml(status || "Unknown");
        let className = String(status || "").toLowerCase().replace(/[^a-z]/g, "");
        return '<span class="badge ' + className + '">' + safeStatus + "</span>";
    }

    function actionButtons(id) {
        let safeId = escapeHtml(id);
        return '<div class="row-actions"><button type="button" class="table-action" data-action="edit" data-id="' + safeId + '">Edit</button><button type="button" class="table-action danger" data-action="delete" data-id="' + safeId + '">Delete</button></div>';
    }

    function addActivity(category, details, status) {
        activity.unshift({ id: makeId(), date: today(0), category: category, details: details, status: status || "Completed" });
        activity = activity.slice(0, 30);
    }

    function renderOverview() {
        document.getElementById("residentCount").textContent = residents.length;
        document.getElementById("staffCount").textContent = staff.length;
        document.getElementById("availableRoomCount").textContent = rooms.filter(function (room) { return room.status === "Available"; }).length;
        document.getElementById("pendingCheckupCount").textContent = checkups.filter(function (item) { return item.status === "Pending"; }).length;

        let body = document.getElementById("activityTable");
        if (!activity.length) {
            body.innerHTML = '<tr><td colspan="4" class="empty-state">No activity yet.</td></tr>';
            return;
        }
        body.innerHTML = activity.slice(0, 8).map(function (item) {
            return "<tr><td>" + formatDate(item.date) + "</td><td>" + escapeHtml(item.category) + "</td><td>" + escapeHtml(item.details) + "</td><td>" + statusBadge(item.status) + "</td></tr>";
        }).join("");
    }

    function renderResidents() {
        let body = document.getElementById("residentsTable");
        document.getElementById("residentListCount").textContent = residents.length + " record(s)";
        body.innerHTML = residents.length ? residents.map(function (resident) {
            return "<tr><td><strong>" + escapeHtml(resident.name) + "</strong><small>" + escapeHtml(resident.phone || "No contact") + "</small></td><td>" + escapeHtml(resident.age) + "</td><td>" + escapeHtml(resident.room || "Unassigned") + "</td><td>" + statusBadge(resident.status) + "</td><td class=\"actions-col\">" + actionButtons(resident.id) + "</td></tr>";
        }).join("") : '<tr><td colspan="5" class="empty-state">No residents added yet.</td></tr>';
    }

    function renderStaff() {
        let body = document.getElementById("staffTable");
        document.getElementById("staffListCount").textContent = staff.length + " record(s)";
        body.innerHTML = staff.length ? staff.map(function (person) {
            return "<tr><td><strong>" + escapeHtml(person.name) + "</strong></td><td>" + escapeHtml(person.role) + "</td><td>" + escapeHtml(person.email) + "</td><td>" + escapeHtml(person.phone || "—") + "</td><td class=\"actions-col\">" + actionButtons(person.id) + "</td></tr>";
        }).join("") : '<tr><td colspan="5" class="empty-state">No staff members added yet.</td></tr>';
    }

    function renderRooms() {
        let body = document.getElementById("roomsTable");
        document.getElementById("roomListCount").textContent = rooms.length + " room(s)";
        body.innerHTML = rooms.length ? rooms.map(function (room) {
            return "<tr><td><strong>" + escapeHtml(room.number) + "</strong></td><td>" + escapeHtml(room.type) + "</td><td>" + escapeHtml(room.capacity) + "</td><td>" + statusBadge(room.status) + "</td><td class=\"actions-col\">" + actionButtons(room.id) + "</td></tr>";
        }).join("") : '<tr><td colspan="5" class="empty-state">No rooms added yet.</td></tr>';
    }

    function renderCheckups() {
        let body = document.getElementById("checkupsTable");
        document.getElementById("checkupListCount").textContent = checkups.length + " record(s)";
        body.innerHTML = checkups.length ? checkups.map(function (item) {
            return "<tr><td><strong>" + escapeHtml(item.resident) + "</strong></td><td>" + escapeHtml(item.doctor) + "</td><td>" + formatDate(item.date) + "</td><td>" + statusBadge(item.status) + "</td><td class=\"actions-col\">" + actionButtons(item.id) + "</td></tr>";
        }).join("") : '<tr><td colspan="5" class="empty-state">No checkups added yet.</td></tr>';
    }

    function renderPayments() {
        let body = document.getElementById("paymentsTable");
        document.getElementById("paymentListCount").textContent = payments.length + " record(s)";
        body.innerHTML = payments.length ? payments.map(function (item) {
            return "<tr><td><strong>" + escapeHtml(item.resident) + "</strong></td><td>" + formatMoney(item.amount) + "</td><td>" + formatDate(item.dueDate) + "</td><td>" + statusBadge(item.status) + "</td><td class=\"actions-col\">" + actionButtons(item.id) + "</td></tr>";
        }).join("") : '<tr><td colspan="5" class="empty-state">No payment records yet.</td></tr>';
    }

    function refreshFormOptions() {
        let roomSelect = document.getElementById("residentRoom");
        let selectedRoom = roomSelect.value;
        let currentResidentId = document.getElementById("residentId").value;
        let currentResident = residents.find(function (item) { return item.id === currentResidentId; });
        let availableRooms = rooms.filter(function (room) {
            return room.status === "Available" || (currentResident && currentResident.room === room.number);
        });
        roomSelect.innerHTML = '<option value="">No room assigned</option>' + availableRooms.map(function (room) {
            return '<option value="' + escapeHtml(room.number) + '">' + escapeHtml(room.number) + " (" + escapeHtml(room.type) + ")</option>";
        }).join("");
        if (availableRooms.some(function (room) { return room.number === selectedRoom; })) roomSelect.value = selectedRoom;

        ["checkupResident", "paymentResident"].forEach(function (elementId) {
            let select = document.getElementById(elementId);
            let oldValue = select.value;
            select.innerHTML = '<option value="">Select resident</option>' + residents.filter(function (item) { return item.status === "Active"; }).map(function (resident) {
                return '<option value="' + escapeHtml(resident.name) + '">' + escapeHtml(resident.name) + "</option>";
            }).join("");
            if (residents.some(function (item) { return item.name === oldValue && item.status === "Active"; })) select.value = oldValue;
        });
    }

    function renderReports() {
        document.getElementById("reportResidents").textContent = residents.length;
        document.getElementById("reportRooms").textContent = rooms.length;
        document.getElementById("reportAvailableRooms").textContent = rooms.filter(function (room) { return room.status === "Available"; }).length;
        let outstanding = payments.filter(function (item) { return item.status !== "Paid"; }).reduce(function (sum, item) { return sum + Number(item.amount || 0); }, 0);
        document.getElementById("reportPendingPayments").textContent = formatMoney(outstanding);
        document.getElementById("reportCompletedCheckups").textContent = checkups.filter(function (item) { return item.status === "Completed"; }).length;
    }

    function renderAll() {
        renderOverview();
        renderResidents();
        renderStaff();
        renderRooms();
        renderCheckups();
        renderPayments();
        refreshFormOptions();
        renderReports();
        saveAll();
    }

    function showSection(sectionName) {
        let validSections = ["overview", "residents", "staff", "rooms", "checkups", "payments", "reports"];
        let section = validSections.includes(sectionName) && canView(sectionName) ? sectionName : "overview";
        document.querySelectorAll("[data-page]").forEach(function (page) {
            page.hidden = page.dataset.page !== section;
        });
        document.querySelectorAll("[data-section]").forEach(function (link) {
            link.classList.toggle("active", link.dataset.section === section);
        });
        history.replaceState(null, "", "#" + section);
    }

    function resetForm(type) {
        let formIds = { resident: "residentForm", staff: "staffForm", room: "roomForm", checkup: "checkupForm", payment: "paymentForm" };
        let titleIds = { resident: "residentFormTitle", staff: "staffFormTitle", room: "roomFormTitle", checkup: "checkupFormTitle", payment: "paymentFormTitle" };
        let submitIds = { resident: "residentSubmit", staff: "staffSubmit", room: "roomSubmit", checkup: "checkupSubmit", payment: "paymentSubmit" };
        let defaults = { resident: "Add Resident", staff: "Add Staff Member", room: "Add Room", checkup: "Add Health Checkup", payment: "Add Payment" };
        let labels = { resident: "Save Resident", staff: "Save Staff", room: "Save Room", checkup: "Save Checkup", payment: "Save Payment" };
        let form = document.getElementById(formIds[type]);
        if (!form) return;
        form.reset();
        let hidden = form.querySelector('input[type="hidden"]');
        if (hidden) hidden.value = "";
        document.getElementById(titleIds[type]).textContent = defaults[type];
        document.getElementById(submitIds[type]).textContent = labels[type];
        if (type === "room") document.getElementById("roomCapacity").value = "1";
        refreshFormOptions();
    }

    function setFormForEdit(type, item) {
        let fields = {
            resident: { id: "residentId", map: { name: "residentName", age: "residentAge", gender: "residentGender", room: "residentRoom", phone: "residentPhone", status: "residentStatus" }, title: "residentFormTitle", submit: "residentSubmit", heading: "Edit Resident", button: "Update Resident" },
            staff: { id: "staffId", map: { name: "staffName", role: "staffRole", email: "staffEmail", phone: "staffPhone" }, title: "staffFormTitle", submit: "staffSubmit", heading: "Edit Staff Member", button: "Update Staff" },
            room: { id: "roomId", map: { number: "roomNumber", type: "roomType", capacity: "roomCapacity", status: "roomStatus" }, title: "roomFormTitle", submit: "roomSubmit", heading: "Edit Room", button: "Update Room" },
            checkup: { id: "checkupId", map: { resident: "checkupResident", doctor: "checkupDoctor", date: "checkupDate", notes: "checkupNotes", status: "checkupStatus" }, title: "checkupFormTitle", submit: "checkupSubmit", heading: "Edit Checkup", button: "Update Checkup" },
            payment: { id: "paymentId", map: { resident: "paymentResident", amount: "paymentAmount", dueDate: "paymentDueDate", status: "paymentStatus" }, title: "paymentFormTitle", submit: "paymentSubmit", heading: "Edit Payment", button: "Update Payment" }
        }[type];

        document.getElementById(fields.id).value = item.id;
        refreshFormOptions();
        Object.keys(fields.map).forEach(function (key) {
            let input = document.getElementById(fields.map[key]);
            input.value = item[key] == null ? "" : item[key];
        });
        if (type === "checkup" || type === "payment") {
            let residentSelectId = type === "checkup" ? "checkupResident" : "paymentResident";
            let residentSelect = document.getElementById(residentSelectId);
            let residentName = item.resident || "";
            let hasOption = Array.from(residentSelect.options).some(function (option) { return option.value === residentName; });
            if (residentName && !hasOption) {
                let oldResidentOption = document.createElement("option");
                oldResidentOption.value = residentName;
                oldResidentOption.textContent = residentName + " (previous record)";
                residentSelect.appendChild(oldResidentOption);
            }
            residentSelect.value = residentName;
        }
        document.getElementById(fields.title).textContent = fields.heading;
        document.getElementById(fields.submit).textContent = fields.button;
        document.getElementById(fields.id).closest("form").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function updateRoomAfterResidentChange(oldRoom, newRoom, newStatus) {
        if (oldRoom && (oldRoom !== newRoom || newStatus !== "Active")) {
            let stillOccupied = residents.some(function (resident) { return resident.room === oldRoom && resident.status === "Active"; });
            if (!stillOccupied) {
                let oldRoomRecord = rooms.find(function (room) { return room.number === oldRoom; });
                if (oldRoomRecord) oldRoomRecord.status = "Available";
            }
        }
        if (newRoom && newStatus === "Active") {
            let newRoomRecord = rooms.find(function (room) { return room.number === newRoom; });
            if (newRoomRecord) newRoomRecord.status = "Occupied";
        }
    }

    function bindForm(formId, type, collectionName, fields, category) {
        document.getElementById(formId).addEventListener("submit", function (event) {
            event.preventDefault();
            if (!canEdit(collectionName)) return;   // read-only role
            let form = event.currentTarget;
            let hiddenId = form.querySelector('input[type="hidden"]').value;
            let data = {};
            fields.forEach(function (field) {
                data[field] = document.getElementById(fieldMap[type][field]).value.trim();
            });

            if (type === "resident") {
                data.age = Number(data.age);
                if (!data.name || data.age < 1 || data.age > 120) return alert("Enter a name and a valid age (1–120).");
                if (data.room) {
                    let room = rooms.find(function (item) { return item.number === data.room; });
                    if (!room) return alert("Choose a room from the available room list.");
                    let alreadyUsed = residents.some(function (item) { return item.id !== hiddenId && item.room === data.room && item.status === "Active"; });
                    if (alreadyUsed) return alert("That room is already assigned to another active resident.");
                }
            }
            if (type === "staff" && staff.some(function (item) { return item.email.toLowerCase() === data.email.toLowerCase() && item.id !== hiddenId; })) {
                return alert("A staff member with this email already exists.");
            }
            if (type === "room") {
                data.capacity = Number(data.capacity);
                let duplicate = rooms.some(function (item) { return item.number.toLowerCase() === data.number.toLowerCase() && item.id !== hiddenId; });
                if (duplicate) return alert("That room number already exists.");
                let existingRoom = rooms.find(function (item) { return item.id === hiddenId; });
                let existingRoomHasResident = existingRoom && residents.some(function (resident) { return resident.room === existingRoom.number && resident.status === "Active"; });
                if (existingRoomHasResident && data.number !== existingRoom.number) return alert("Reassign the resident before changing this room number.");
                let assigned = residents.some(function (resident) { return resident.room === data.number && resident.status === "Active"; });
                if (assigned && data.status !== "Occupied") return alert("This room has an active resident, so its status must remain Occupied.");
            }
            if (type === "payment") {
                data.amount = Number(data.amount);
                if (!Number.isFinite(data.amount) || data.amount <= 0) return alert("Enter a payment amount greater than zero.");
            }

            let collection = getCollection(type);
            let existingIndex = collection.findIndex(function (item) { return item.id === hiddenId; });
            if (existingIndex >= 0) {
                let previous = collection[existingIndex];
                collection[existingIndex] = Object.assign({}, previous, data);
                if (type === "resident") updateRoomAfterResidentChange(previous.room, data.room, data.status);
                addActivity(category, "Updated " + (data.name || data.number || data.resident || "a record"), "Completed");
            } else {
                let newItem = Object.assign({ id: makeId() }, data);
                collection.unshift(newItem);
                if (type === "resident") updateRoomAfterResidentChange("", data.room, data.status);
                addActivity(category, "Added " + (data.name || data.number || data.resident || "a record"), "Completed");
            }

            resetForm(type);
            renderAll();
        });
    }

    let fieldMap = {
        resident: { name: "residentName", age: "residentAge", gender: "residentGender", room: "residentRoom", phone: "residentPhone", status: "residentStatus" },
        staff: { name: "staffName", role: "staffRole", email: "staffEmail", phone: "staffPhone" },
        room: { number: "roomNumber", type: "roomType", capacity: "roomCapacity", status: "roomStatus" },
        checkup: { resident: "checkupResident", doctor: "checkupDoctor", date: "checkupDate", notes: "checkupNotes", status: "checkupStatus" },
        payment: { resident: "paymentResident", amount: "paymentAmount", dueDate: "paymentDueDate", status: "paymentStatus" }
    };

    function getCollection(type) {
        return { resident: residents, staff: staff, room: rooms, checkup: checkups, payment: payments }[type];
    }

    function deleteRecord(type, id) {
        let collection = getCollection(type);
        let item = collection.find(function (record) { return record.id === id; });
        if (!item || !window.confirm("Delete this record? This action cannot be undone.")) return;

        if (type === "room" && residents.some(function (resident) { return resident.room === item.number && resident.status === "Active"; })) {
            alert("This room cannot be deleted while an active resident is assigned to it. Reassign the resident first.");
            return;
        }
        if (type === "resident" && item.room) {
            let remaining = residents.filter(function (resident) { return resident.id !== id && resident.room === item.room && resident.status === "Active"; });
            let room = rooms.find(function (record) { return record.number === item.room; });
            if (room && remaining.length === 0) room.status = "Available";
        }
        let index = collection.findIndex(function (record) { return record.id === id; });
        collection.splice(index, 1);
        addActivity("Record Deleted", "Deleted " + (item.name || item.number || item.resident || "a record"), "Completed");
        renderAll();
    }

    function handleTableAction(event) {
        let button = event.target.closest("button[data-action]");
        if (!button) return;
        let row = button.closest("tbody");
        let typeByTable = { residentsTable: "resident", staffTable: "staff", roomsTable: "room", checkupsTable: "checkup", paymentsTable: "payment" };
        let type = typeByTable[row ? row.id : ""];
        if (!type) return;
        let collectionByType = { resident: "residents", staff: "staff", room: "rooms", checkup: "checkups", payment: "payments" };
        if (!canEdit(collectionByType[type])) return;   // read-only role
        let collection = getCollection(type);
        let item = collection.find(function (record) { return record.id === button.dataset.id; });
        if (!item) return;
        if (button.dataset.action === "delete") deleteRecord(type, item.id);
        if (button.dataset.action === "edit") setFormForEdit(type, item);
    }

    function csvEscape(value) {
        let text = String(value == null ? "" : value);
        return '"' + text.replace(/"/g, '""') + '"';
    }

    function exportCsv(type) {
        let datasets = { residents: residents, staff: staff, rooms: rooms, checkups: checkups, payments: payments };
        let records = datasets[type];
        if (!records) return;
        if (!records.length) return alert("There are no " + type + " records to export.");
        let headers = Object.keys(records[0]);
        let lines = [headers.map(csvEscape).join(",")].concat(records.map(function (record) {
            return headers.map(function (header) { return csvEscape(record[header]); }).join(",");
        }));
        let blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
        let url = URL.createObjectURL(blob);
        let link = document.createElement("a");
        link.href = url;
        link.download = "olders-home-" + type + ".csv";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }

    // Hide what the logged-in role may not use
    function applyPermissions() {
        document.querySelectorAll("[data-section]").forEach(function (link) {
            link.parentElement.hidden = !canView(link.dataset.section);
        });
        document.querySelectorAll("[data-requires]").forEach(function (item) {
            item.hidden = !canView(item.dataset.requires);
        });
        let formByPage = { residents: "residentForm", staff: "staffForm", rooms: "roomForm", checkups: "checkupForm", payments: "paymentForm" };
        Object.keys(formByPage).forEach(function (page) {
            if (canEdit(page)) return;
            document.getElementById(formByPage[page]).hidden = true;
            let pageElement = document.getElementById("section-" + page);
            pageElement.classList.add("read-only-section");
            pageElement.querySelector(".management-grid").style.gridTemplateColumns = "1fr";
           
        });
    }

    function initialize() {
        document.getElementById("headerUser").textContent = currentUser.name + " • " + currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
        document.getElementById("logoutButton").addEventListener("click", function () {
            window.location.href = "../Model/logout.php";
        });

        document.querySelectorAll("[data-section]").forEach(function (link) {
            link.addEventListener("click", function (event) {
                event.preventDefault();
                showSection(link.dataset.section);
            });
        });

        document.querySelectorAll("tbody").forEach(function (body) { body.addEventListener("click", handleTableAction); });
        document.querySelectorAll("[data-cancel]").forEach(function (button) {
            button.addEventListener("click", function () { resetForm(button.dataset.cancel); });
        });
        document.querySelectorAll("[data-export]").forEach(function (button) {
            button.addEventListener("click", function () { exportCsv(button.dataset.export); });
        });
        document.getElementById("printReport").addEventListener("click", function () { window.print(); });

        bindForm("residentForm", "resident", "residents", ["name", "age", "gender", "room", "phone", "status"], "Resident");
        bindForm("staffForm", "staff", "staff", ["name", "role", "email", "phone"], "Staff");
        bindForm("roomForm", "room", "rooms", ["number", "type", "capacity", "status"], "Room");
        bindForm("checkupForm", "checkup", "checkups", ["resident", "doctor", "date", "notes", "status"], "Health Checkup");
        bindForm("paymentForm", "payment", "payments", ["resident", "amount", "dueDate", "status"], "Payment");

        applyPermissions();
        renderAll();
        let startingSection = window.location.hash.replace("#", "") || "overview";
        showSection(startingSection);
    }

    document.addEventListener("DOMContentLoaded", function () { loadFromServer(initialize); });
})();
