document.addEventListener("DOMContentLoaded", () => {
    const state = {
        houseKey: getInitialHouseKey(),
        data: cloneStarterData(getInitialHouseKey()),
        ref: null,
        listener: null,
        credentials: null,
        crop: {
            type: null,
            index: null,
            instance: null
        }
    };

    const elements = {
        loginScreen: document.getElementById("login-screen"),
        mainAdmin: document.getElementById("main-admin"),
        loginForm: document.getElementById("loginForm"),
        loginHouse: document.getElementById("loginHouse"),
        adminEmail: document.getElementById("adminEmail"),
        adminPassword: document.getElementById("adminPassword"),
        loginError: document.getElementById("loginError"),
        loginCrest: document.getElementById("loginCrest"),
        houseSelector: document.getElementById("houseSelector"),
        logoutBtn: document.getElementById("logoutBtn"),
        viewHouseLink: document.getElementById("viewHouseLink"),
        syncStatus: document.getElementById("syncStatus"),
        cropModal: document.getElementById("crop-modal"),
        imageToCrop: document.getElementById("imageToCrop")
    };

    populateHouseSelects();
    setupTabs();
    bindForms();
    bindListActions();
    bindCropper();
    applyHouseTheme(state.houseKey);

    elements.loginForm.addEventListener("submit", async event => {
        event.preventDefault();
        await login();
    });

    elements.loginHouse.addEventListener("change", event => {
        applyHouseTheme(event.target.value);
    });

    elements.houseSelector.addEventListener("change", async event => {
        await switchHouse(event.target.value);
    });

    elements.logoutBtn.addEventListener("click", async () => {
        await logout();
    });

    document.getElementById("downloadJsonBtn").addEventListener("click", downloadCurrentHouseJson);

    async function login() {
        const houseKey = elements.loginHouse.value;
        const email = elements.adminEmail.value.trim();
        const password = elements.adminPassword.value;

        clearLoginError();

        try {
            if (email) {
                const auth = HouseFirebase.getAuth(houseKey);
                if (!auth) throw new Error("Firebase Auth SDK is not available.");
                await auth.signInWithEmailAndPassword(email, password);
                state.credentials = { email, password };
            } else if (password === HouseFirebase.setupPassword) {
                state.credentials = null;
            } else {
                throw new Error("Enter a Firebase admin email or use the setup password from firebase-init.js.");
            }

            elements.loginScreen.style.display = "none";
            elements.mainAdmin.style.display = "block";
            await switchHouse(houseKey);
        } catch (error) {
            showLoginError(error.message);
        }
    }

    async function logout() {
        detachListener();

        try {
            const auth = HouseFirebase.getAuth(state.houseKey);
            if (auth && auth.currentUser) {
                await auth.signOut();
            }
        } catch (error) {
            console.warn("Sign out failed:", error.message);
        }

        state.credentials = null;
        elements.adminPassword.value = "";
        elements.mainAdmin.style.display = "none";
        elements.loginScreen.style.display = "flex";
        setSyncStatus("Signed out", "muted");
    }

    async function switchHouse(houseKey) {
        if (!HOUSE_CONFIG[houseKey]) houseKey = "taurus";

        detachListener();
        state.houseKey = houseKey;
        state.data = cloneStarterData(houseKey);
        elements.houseSelector.value = houseKey;
        elements.loginHouse.value = houseKey;

        applyHouseTheme(houseKey);
        renderDashboard();
        setSyncStatus("Connecting", "muted");
        updateAdminUrl(houseKey);

        try {
            await signIntoHouseProjectIfNeeded(houseKey);
            state.ref = HouseFirebase.getHouseRef(houseKey);

            state.listener = snapshot => {
                const firebaseData = snapshot.val();

                if (firebaseData) {
                    state.data = normalizeHouseData(firebaseData);
                    renderDashboard();
                    setSyncStatus("Synced", "success");
                    return;
                }

                state.data = cloneStarterData(houseKey);
                renderDashboard();
                seedStarterData();
            };

            state.ref.on("value", state.listener, error => {
                setSyncStatus("Read blocked", "error");
                console.warn("Firebase read failed:", error.message);
            });
        } catch (error) {
            setSyncStatus("Local only", "error");
            console.warn("Firebase connection failed:", error.message);
        }
    }

    async function signIntoHouseProjectIfNeeded(houseKey) {
        if (!state.credentials) return;

        const auth = HouseFirebase.getAuth(houseKey);
        if (!auth || auth.currentUser) return;

        await auth.signInWithEmailAndPassword(state.credentials.email, state.credentials.password);
    }

    function seedStarterData() {
        if (!state.ref) return;

        state.ref.set(state.data)
            .then(() => setSyncStatus("Seeded", "success"))
            .catch(error => {
                setSyncStatus("Seed failed", "error");
                console.warn("Firebase seed failed:", error.message);
            });
    }

    function detachListener() {
        if (state.ref && state.listener) {
            state.ref.off("value", state.listener);
        }
        state.ref = null;
        state.listener = null;
    }

    function saveCurrentData() {
        if (!state.ref) {
            setSyncStatus("Not connected", "error");
            alert("Firebase is not connected for this house yet.");
            return Promise.resolve();
        }

        setSyncStatus("Saving", "muted");
        return state.ref.set(state.data)
            .then(() => setSyncStatus("Synced", "success"))
            .catch(error => {
                setSyncStatus("Save failed", "error");
                alert(`Failed to save to Firebase: ${error.message}`);
            });
    }

    function renderDashboard() {
        populateDropdown();
        renderLists();
        renderAdminSummary();
        renderFirebaseDetails();
    }

    function renderAdminSummary() {
        const config = HOUSE_CONFIG[state.houseKey];
        const stats = calculateStats(state.data);

        document.getElementById("adminHouseTitle").textContent = config.label;
        document.getElementById("adminHouseMotto").textContent = config.motto;
        document.getElementById("adminMembersCount").textContent = stats.members;
        document.getElementById("adminPointsCount").textContent = stats.points;
        document.getElementById("adminHouseLogo").innerHTML = `<span class="gold-text">${escapeHTML(config.name.toUpperCase())}</span> ADMIN`;
        elements.viewHouseLink.href = config.url;
    }

    function renderFirebaseDetails() {
        const target = HouseFirebase.getFirebaseTarget(state.houseKey);
        const title = document.getElementById("firebaseTargetTitle");
        const details = document.getElementById("firebaseDetails");

        title.textContent = `${HOUSE_CONFIG[state.houseKey].label} Firebase`;
        details.innerHTML = `
            <div><span>Project</span><strong>${escapeHTML(target.projectId)}</strong></div>
            <div><span>Database</span><strong>${escapeHTML(target.databaseURL)}</strong></div>
            <div><span>Path</span><strong>${escapeHTML(target.path)}</strong></div>
            <div><span>Mode</span><strong>${target.dedicatedProject ? "Dedicated Firebase project" : "Shared project, separate branch"}</strong></div>
        `;
    }

    function renderLists() {
        renderResultList();
        renderNewsList();
        renderMemberList();
        renderLeadershipLists();
    }

    function renderResultList() {
        const lbList = document.getElementById("lbList");
        const achievements = state.data.achievements || [];

        if (!achievements.length) {
            lbList.innerHTML = emptyState("No results logged yet.");
            return;
        }

        lbList.innerHTML = achievements
            .map((achievement, index) => ({ achievement, index }))
            .reverse()
            .map(({ achievement, index }) => `
                <div class="data-item">
                    <div>
                        <b>${escapeHTML(achievement.student)}</b>
                        <span>${escapeHTML(achievement.event)}</span>
                        <small>${escapeHTML(achievement.position)} · +${Number(achievement.points) || 0} pts${achievement.date ? ` · ${formatDate(achievement.date)}` : ""}</small>
                    </div>
                    <button class="btn-danger" type="button" data-action="delete-achievement" data-index="${index}">Delete</button>
                </div>
            `).join("");
    }

    function renderNewsList() {
        const newsList = document.getElementById("newsList");
        const news = state.data.news || [];

        if (!news.length) {
            newsList.innerHTML = emptyState("No news posted yet.");
            return;
        }

        newsList.innerHTML = news
            .map((item, index) => ({ item, index }))
            .reverse()
            .map(({ item, index }) => `
                <div class="data-item">
                    <div>
                        <b>${escapeHTML(item.title)}</b>
                        <span>${formatDate(item.date)}</span>
                        <small>${item.img ? "Image attached" : "Text update"}</small>
                    </div>
                    <button class="btn-danger" type="button" data-action="delete-news" data-index="${index}">Delete</button>
                </div>
            `).join("");
    }

    function renderMemberList() {
        const memberList = document.getElementById("memberList");
        const groups = state.data.studentsByClass || [];

        if (!groups.length) {
            memberList.innerHTML = emptyState("No members added yet.");
            return;
        }

        memberList.innerHTML = groups.map((group, classIndex) => `
            <div class="data-group-title">${escapeHTML(group.className)}</div>
            ${(group.students || []).map((student, studentIndex) => `
                <div class="data-item">
                    <div>
                        <b>${escapeHTML(student.name)}</b>
                        <small>${escapeHTML(roleLabel(student.role))}</small>
                    </div>
                    <button class="btn-danger" type="button" data-action="delete-member" data-class-index="${classIndex}" data-student-index="${studentIndex}">Delete</button>
                </div>
            `).join("")}
        `).join("");
    }

    function renderLeadershipLists() {
        const teachersList = document.getElementById("teachersProfileList");
        const councilList = document.getElementById("councilProfileList");

        teachersList.innerHTML = state.data.teachers.length
            ? state.data.teachers.map((teacher, index) => renderProfileItem(teacher, "teachers", index)).join("")
            : emptyState("No teachers added yet.");

        councilList.innerHTML = state.data.council.length
            ? state.data.council.map((member, index) => renderProfileItem(member, "council", index)).join("")
            : emptyState("No council members added yet.");
    }

    function renderProfileItem(person, type, index) {
        return `
            <div class="data-item profile-data-item">
                <div class="data-person">
                    <img src="${escapeAttribute(person.img || PROFILE_IMAGES.teacher)}" alt="${escapeAttribute(person.name)}">
                    <div>
                        <b>${escapeHTML(person.name)}</b>
                        <small>${escapeHTML(person.role || person.position || "Leadership")}</small>
                    </div>
                </div>
                <div class="item-actions">
                    <label class="btn-secondary compact-upload">
                        Photo
                        <input type="file" accept="image/*" data-upload-image data-type="${type}" data-index="${index}">
                    </label>
                    <button class="btn-danger" type="button" data-action="delete-profile" data-type="${type}" data-index="${index}">Delete</button>
                </div>
            </div>
        `;
    }

    function populateDropdown() {
        const dataList = document.getElementById("studentNames");
        const names = new Set();

        state.data.studentsByClass.forEach(group => {
            (group.students || []).forEach(student => {
                if (student.name) names.add(student.name);
            });
        });

        dataList.innerHTML = Array.from(names)
            .sort((a, b) => a.localeCompare(b))
            .map(name => `<option value="${escapeAttribute(name)}">`)
            .join("");
    }

    function bindForms() {
        document.getElementById("leaderboardForm").addEventListener("submit", event => {
            event.preventDefault();

            const student = document.getElementById("lbName").value.trim();
            const eventName = document.getElementById("lbEvent").value.trim();
            const position = document.getElementById("lbPosition").value;
            const date = document.getElementById("lbDate").value || todayISO();

            if (!student || !eventName) return;

            state.data.achievements.push({
                student,
                event: eventName,
                position,
                points: getPoints(position),
                date
            });

            event.target.reset();
            document.getElementById("lbDate").value = todayISO();
            saveCurrentData();
        });

        document.getElementById("newsForm").addEventListener("submit", event => {
            event.preventDefault();

            const title = document.getElementById("newsTitle").value.trim();
            const date = document.getElementById("newsDate").value;
            const description = document.getElementById("newsDesc").value.trim();
            const img = document.getElementById("newsImage").value.trim();

            if (!title || !date || !description) return;

            const newsItem = { title, date, description };
            if (img) newsItem.img = img;

            state.data.news.push(newsItem);
            event.target.reset();
            saveCurrentData();
        });

        document.getElementById("memberForm").addEventListener("submit", event => {
            event.preventDefault();

            const name = document.getElementById("memName").value.trim();
            const className = document.getElementById("memClass").value.trim();
            const role = document.getElementById("memRole").value;

            if (!name || !className) return;

            let classGroup = state.data.studentsByClass.find(group => group.className.toLowerCase() === className.toLowerCase());
            if (!classGroup) {
                classGroup = { className, students: [] };
                state.data.studentsByClass.push(classGroup);
            }

            classGroup.students.push({ name, role });
            event.target.reset();
            saveCurrentData();
        });

        document.getElementById("teacherForm").addEventListener("submit", event => {
            event.preventDefault();

            const name = document.getElementById("teacherName").value.trim();
            const role = document.getElementById("teacherRole").value.trim();
            const className = document.getElementById("teacherClass").value.trim();
            const phone = document.getElementById("teacherPhone").value.trim();

            if (!name || !role) return;

            state.data.teachers.push({
                name,
                role,
                class: className,
                phone,
                img: PROFILE_IMAGES.teacher
            });

            event.target.reset();
            saveCurrentData();
        });

        document.getElementById("councilForm").addEventListener("submit", event => {
            event.preventDefault();

            const name = document.getElementById("councilName").value.trim();
            const position = document.getElementById("councilPosition").value.trim();
            const grade = document.getElementById("councilGrade").value;
            const gender = document.getElementById("councilGender").value;

            if (!name || !position) return;

            state.data.council.push({
                name,
                position,
                grade: grade ? Number(grade) : "",
                gender,
                img: gender === "F" ? PROFILE_IMAGES.female : PROFILE_IMAGES.male
            });

            event.target.reset();
            saveCurrentData();
        });

        document.getElementById("lbDate").value = todayISO();
        document.getElementById("newsDate").value = todayISO();
    }

    function bindListActions() {
        document.addEventListener("click", event => {
            const button = event.target.closest("[data-action]");
            if (!button) return;

            const action = button.dataset.action;
            const confirmed = confirm("Delete this item?");
            if (!confirmed) return;

            if (action === "delete-achievement") {
                state.data.achievements.splice(Number(button.dataset.index), 1);
            }

            if (action === "delete-news") {
                state.data.news.splice(Number(button.dataset.index), 1);
            }

            if (action === "delete-member") {
                const classIndex = Number(button.dataset.classIndex);
                const studentIndex = Number(button.dataset.studentIndex);
                state.data.studentsByClass[classIndex].students.splice(studentIndex, 1);
                state.data.studentsByClass = state.data.studentsByClass.filter(group => (group.students || []).length);
            }

            if (action === "delete-profile") {
                state.data[button.dataset.type].splice(Number(button.dataset.index), 1);
            }

            saveCurrentData();
        });

        document.addEventListener("change", event => {
            const input = event.target.closest("[data-upload-image]");
            if (!input) return;
            startCrop(input);
        });
    }

    function bindCropper() {
        document.getElementById("applyCropBtn").addEventListener("click", () => {
            if (!state.crop.instance) return;

            const canvas = state.crop.instance.getCroppedCanvas({
                width: 360,
                height: 360
            });

            state.data[state.crop.type][state.crop.index].img = canvas.toDataURL("image/jpeg", 0.82);
            closeCropper();
            saveCurrentData();
        });

        document.getElementById("cancelCropBtn").addEventListener("click", closeCropper);
    }

    function startCrop(input) {
        const file = input.files[0];
        if (!file) return;

        state.crop.type = input.dataset.type;
        state.crop.index = Number(input.dataset.index);

        const reader = new FileReader();
        reader.onload = event => {
            elements.imageToCrop.src = event.target.result;
            elements.cropModal.style.display = "flex";
            elements.cropModal.setAttribute("aria-hidden", "false");

            if (state.crop.instance) state.crop.instance.destroy();
            state.crop.instance = new Cropper(elements.imageToCrop, {
                aspectRatio: 1,
                viewMode: 2,
                autoCropArea: 0.86
            });
        };

        reader.readAsDataURL(file);
        input.value = "";
    }

    function closeCropper() {
        elements.cropModal.style.display = "none";
        elements.cropModal.setAttribute("aria-hidden", "true");

        if (state.crop.instance) {
            state.crop.instance.destroy();
            state.crop.instance = null;
        }

        state.crop.type = null;
        state.crop.index = null;
    }

    function setupTabs() {
        const tabs = document.querySelectorAll(".tab-btn");
        const sections = document.querySelectorAll(".admin-section");

        tabs.forEach(tab => {
            tab.addEventListener("click", () => {
                tabs.forEach(item => item.classList.remove("active"));
                tab.classList.add("active");

                sections.forEach(section => {
                    section.classList.toggle("active", section.id === tab.dataset.target);
                });
            });
        });
    }

    function populateHouseSelects() {
        const options = Object.keys(HOUSE_CONFIG)
            .map(key => `<option value="${key}">${HOUSE_CONFIG[key].label}</option>`)
            .join("");

        elements.loginHouse.innerHTML = options;
        elements.houseSelector.innerHTML = options;
        elements.loginHouse.value = state.houseKey;
        elements.houseSelector.value = state.houseKey;
    }

    function applyHouseTheme(houseKey) {
        const config = HOUSE_CONFIG[houseKey];
        const root = document.documentElement;

        root.style.setProperty("--house-color", config.color);
        root.style.setProperty("--house-color-strong", config.colorStrong);
        root.style.setProperty("--house-glow", config.glow);
        root.style.setProperty("--gold", config.color);
        root.style.setProperty("--gold-glow", config.glow);
        elements.loginCrest.textContent = config.crest;
    }

    function setSyncStatus(label, tone) {
        elements.syncStatus.textContent = label;
        elements.syncStatus.className = `sync-pill ${tone || "muted"}`;
    }

    function showLoginError(message) {
        elements.loginError.textContent = message;
        elements.loginError.style.display = "block";
    }

    function clearLoginError() {
        elements.loginError.textContent = "";
        elements.loginError.style.display = "none";
    }

    function downloadCurrentHouseJson() {
        const config = HOUSE_CONFIG[state.houseKey];
        const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = `${config.key}-house-data.json`;
        anchor.click();
        URL.revokeObjectURL(url);
    }
});

function getInitialHouseKey() {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("house") || "taurus";
    return HOUSE_CONFIG[requested] ? requested : "taurus";
}

function updateAdminUrl(houseKey) {
    const nextUrl = `admin.html?house=${houseKey}`;
    if (!window.location.href.endsWith(nextUrl)) {
        window.history.replaceState(null, "", nextUrl);
    }
}

function cloneStarterData(houseKey) {
    return normalizeHouseData(JSON.parse(JSON.stringify(HOUSE_DATA[houseKey] || {})));
}

function normalizeHouseData(data) {
    const normalized = data || {};
    return {
        heroImage: normalized.heroImage || PROFILE_IMAGES.hero,
        teachers: Array.isArray(normalized.teachers) ? normalized.teachers : [],
        council: Array.isArray(normalized.council) ? normalized.council : [],
        achievements: Array.isArray(normalized.achievements) ? normalized.achievements : [],
        studentsByClass: Array.isArray(normalized.studentsByClass) ? normalized.studentsByClass : [],
        news: Array.isArray(normalized.news) ? normalized.news : []
    };
}

function calculateStats(data) {
    const members = data.studentsByClass.reduce((total, group) => total + (group.students || []).length, 0);
    const points = data.achievements.reduce((total, achievement) => total + (Number(achievement.points) || 0), 0);
    return { members, points };
}

function getPoints(position) {
    if (position === "1st") return 4;
    if (position === "2nd") return 3;
    if (position === "3rd") return 2;
    return 1;
}

function roleLabel(role) {
    const labels = {
        house_council: "House Council",
        leo_council: "House Council",
        council: "Council",
        class_rep: "Class Rep",
        member: "Member"
    };
    return labels[role] || "Member";
}

function todayISO() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function formatDate(value) {
    if (!value) return "Date TBA";
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function emptyState(message) {
    return `<div class="empty-state">${escapeHTML(message)}</div>`;
}

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function escapeAttribute(value) {
    return escapeHTML(value).replace(/`/g, "&#096;");
}
