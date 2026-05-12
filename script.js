document.addEventListener("DOMContentLoaded", () => {
    const pageType = document.body.dataset.page;

    if (pageType === "portal") {
        initPortal();
        return;
    }

    if (pageType === "house") {
        initHousePage();
    }
});

function initPortal() {
    const portalData = { ...HOUSE_DATA };

    renderPortal(portalData);

    Object.keys(HOUSE_CONFIG).forEach(houseKey => {
        try {
            const ref = HouseFirebase.getHouseRef(houseKey);
            ref.on("value", snapshot => {
                const firebaseData = snapshot.val();
                if (firebaseData) {
                    portalData[houseKey] = normalizeHouseData(firebaseData);
                    renderPortal(portalData);
                }
            }, error => {
                console.warn(`Firebase read failed for ${houseKey}:`, error.message);
            });
        } catch (error) {
            console.warn(`Using local data for ${houseKey}:`, error.message);
        }
    });
}

function renderPortal(portalData) {
    const houseCards = document.getElementById("houseCards");
    const scoreboard = document.getElementById("portalScoreboard");

    if (houseCards) {
        houseCards.innerHTML = Object.keys(HOUSE_CONFIG).map(key => {
            const config = HOUSE_CONFIG[key];
            const stats = calculateStats(portalData[key]);
            const leader = getTopStudent(portalData[key]);

            return `
                <a class="house-card" href="${config.url}" style="--house-color:${config.color}; --house-glow:${config.glow};">
                    <div class="house-card-crest">${escapeHTML(config.crest)}</div>
                    <div>
                        <p class="eyebrow">${escapeHTML(config.colorName)} House</p>
                        <h2>${escapeHTML(config.name)}</h2>
                        <p>${escapeHTML(config.theme)}</p>
                    </div>
                    <div class="house-card-meta">
                        <span>${stats.members} members</span>
                        <span>${stats.points} pts</span>
                        <span>${leader ? `Leader: ${escapeHTML(leader.name)}` : "No results yet"}</span>
                    </div>
                </a>
            `;
        }).join("");
    }

    if (scoreboard) {
        scoreboard.innerHTML = Object.keys(HOUSE_CONFIG).map(key => {
            const config = HOUSE_CONFIG[key];
            const stats = calculateStats(portalData[key]);

            return `
                <a class="score-tile" href="${config.url}" style="--house-color:${config.color};">
                    <span>${escapeHTML(config.name)}</span>
                    <strong>${stats.points}</strong>
                    <small>points</small>
                </a>
            `;
        }).join("");
    }
}

function initHousePage() {
    const houseKey = getActiveHouseKey();
    const config = HOUSE_CONFIG[houseKey];
    let currentData = normalizeHouseData(HOUSE_DATA[houseKey]);

    applyHouseTheme(config, currentData);
    setupSectionNavigation();
    renderHousePage(config, currentData);

    try {
        const dbRef = HouseFirebase.getHouseRef(houseKey);
        dbRef.on("value", snapshot => {
            const data = snapshot.val();
            if (data) {
                currentData = normalizeHouseData(data);
                renderHousePage(config, currentData);
            }
        }, error => {
            console.warn("Firebase read failed, using local starter data:", error.message);
        });
    } catch (error) {
        console.warn("Firebase is not configured. Rendering local starter data.", error.message);
    }
}

function setupSectionNavigation() {
    const navLinks = document.querySelectorAll(".nav-links a[data-target]");
    const sections = document.querySelectorAll(".section");

    navLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            const targetId = link.getAttribute("data-target");

            navLinks.forEach(item => item.classList.remove("active"));
            link.classList.add("active");

            sections.forEach(section => {
                section.classList.toggle("active", section.id === targetId);
                if (section.id === targetId) {
                    section.style.animation = "none";
                    section.offsetHeight;
                    section.style.animation = null;
                }
            });
        });
    });
}

function renderHousePage(config, data) {
    renderHeroStats(data);
    renderTeachers(data.teachers);
    renderCouncil(data.council);
    renderLeaderboard(data.achievements);
    renderMembers(data.studentsByClass);
    renderNews(data.news);
}

function applyHouseTheme(config, data) {
    const root = document.documentElement;
    root.style.setProperty("--house-color", config.color);
    root.style.setProperty("--house-color-strong", config.colorStrong);
    root.style.setProperty("--house-glow", config.glow);
    root.style.setProperty("--gold", config.color);
    root.style.setProperty("--gold-glow", config.glow);

    document.title = `${config.name} House | ${config.motto}`;

    setText("[data-house-name]", config.name.toUpperCase());
    setText("[data-house-label]", config.label);
    setText("[data-house-title]", config.motto);
    setText("[data-house-motto]", `"${config.motto}"`);
    setText("[data-house-crest]", config.crest);
    setText("[data-house-footer]", config.label);
    setText("[data-house-footer-motto]", config.motto);

    const heroBg = document.getElementById("heroBg");
    if (heroBg) {
        heroBg.style.backgroundImage = `url('${data.heroImage || PROFILE_IMAGES.hero}')`;
    }

    const adminLink = document.getElementById("adminLink");
    if (adminLink) {
        adminLink.href = `admin.html?house=${config.key}`;
    }
}

function renderHeroStats(data) {
    const heroStats = document.getElementById("heroStats");
    if (!heroStats) return;

    const stats = calculateStats(data);
    heroStats.innerHTML = `
        <div><strong>${stats.members}</strong><span>Members</span></div>
        <div><strong>${stats.points}</strong><span>Points</span></div>
        <div><strong>${stats.events}</strong><span>Results</span></div>
    `;
}

function renderTeachers(teachers) {
    const teachersGrid = document.getElementById("teachersGrid");
    if (!teachersGrid) return;

    if (!teachers.length) {
        teachersGrid.innerHTML = emptyState("No teachers have been added yet.");
        return;
    }

    teachersGrid.innerHTML = teachers.map(teacher => `
        <article class="glass-card profile-card">
            <div class="profile-img-container">
                <img src="${escapeAttribute(teacher.img || PROFILE_IMAGES.teacher)}" alt="${escapeAttribute(teacher.name)}">
            </div>
            <h3>${escapeHTML(teacher.name)}</h3>
            <div class="role">${escapeHTML(teacher.role || "House Mentor")}</div>
            <div class="meta">${teacher.class ? `Class: ${escapeHTML(teacher.class)}` : "House leadership"}</div>
        </article>
    `).join("");
}

function renderCouncil(council) {
    const councilGrid = document.getElementById("councilGrid");
    if (!councilGrid) return;

    if (!council.length) {
        councilGrid.innerHTML = emptyState("No council members have been added yet.");
        return;
    }

    councilGrid.innerHTML = council.map(member => `
        <article class="glass-card profile-card">
            <div class="profile-img-container">
                <img src="${escapeAttribute(member.img || PROFILE_IMAGES.male)}" alt="${escapeAttribute(member.name)}">
            </div>
            <h3>${escapeHTML(member.name)}</h3>
            <div class="role">${escapeHTML(member.position || "Council Member")}</div>
            <div class="meta">${member.grade ? `Grade ${escapeHTML(String(member.grade))}` : "Student leader"}</div>
        </article>
    `).join("");
}

function renderLeaderboard(achievements) {
    const leaderboardBody = document.getElementById("leaderboardBody");
    const achievementsList = document.getElementById("achievementsList");
    const leaderboard = getLeaderboard(achievements);

    if (leaderboardBody) {
        if (!leaderboard.length) {
            leaderboardBody.innerHTML = `<tr><td colspan="3">${emptyState("No results have been logged yet.")}</td></tr>`;
        } else {
            leaderboardBody.innerHTML = leaderboard.map((student, index) => {
                const rankClass = index < 3 ? `rank-${index + 1}` : "";
                return `
                    <tr>
                        <td><span class="rank-badge ${rankClass}">${index + 1}</span></td>
                        <td><strong>${escapeHTML(student.name)}</strong></td>
                        <td class="gold-text"><b>${student.points}</b> pts</td>
                    </tr>
                `;
            }).join("");
        }
    }

    if (achievementsList) {
        if (!achievements.length) {
            achievementsList.innerHTML = emptyState("Recent achievements will appear here.");
            return;
        }

        achievementsList.innerHTML = achievements
            .slice()
            .reverse()
            .slice(0, 8)
            .map(achievement => `
                <article class="achievement-row">
                    <div>
                        <h4>${escapeHTML(achievement.student)}</h4>
                        <small class="text-muted">${escapeHTML(achievement.event)}${achievement.date ? ` - ${formatDate(achievement.date)}` : ""}</small>
                    </div>
                    <div class="achievement-points">
                        <span class="badge badge-gold">${escapeHTML(achievement.position)}</span>
                        <strong class="gold-text">+${Number(achievement.points) || 0}</strong>
                    </div>
                </article>
            `).join("");
    }
}

function renderMembers(classGroups) {
    const membersContainer = document.getElementById("membersContainer");
    if (!membersContainer) return;

    if (!classGroups.length) {
        membersContainer.innerHTML = emptyState("No members have been added yet.");
        return;
    }

    membersContainer.innerHTML = classGroups.map(group => `
        <article class="class-group">
            <h3>${escapeHTML(group.className)}</h3>
            <div class="student-grid">
                ${(group.students || []).map(student => `
                    <div class="student-pill ${normalizeRole(student.role)}">
                        <span>${escapeHTML(student.name)}</span>
                        <small>${escapeHTML(roleLabel(student.role))}</small>
                    </div>
                `).join("")}
            </div>
        </article>
    `).join("");
}

function renderNews(news) {
    const newsGrid = document.getElementById("newsGrid");
    if (!newsGrid) return;

    if (!news.length) {
        newsGrid.innerHTML = emptyState("No news has been posted yet.");
        return;
    }

    newsGrid.innerHTML = news
        .slice()
        .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
        .map(item => `
            <article class="glass-card news-card">
                ${item.img ? `<img src="${escapeAttribute(item.img)}" alt="${escapeAttribute(item.title)}" class="news-img">` : ""}
                <span class="date">${formatDate(item.date)}</span>
                <h3>${escapeHTML(item.title)}</h3>
                <p>${escapeHTML(item.description)}</p>
            </article>
        `).join("");
}

function getActiveHouseKey() {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("house") || document.body.dataset.house || "taurus";
    return HOUSE_CONFIG[requested] ? requested : "taurus";
}

function calculateStats(data) {
    const normalized = normalizeHouseData(data || {});
    const members = normalized.studentsByClass.reduce((total, group) => total + (group.students || []).length, 0);
    const points = normalized.achievements.reduce((total, achievement) => total + (Number(achievement.points) || 0), 0);

    return {
        members,
        points,
        events: normalized.achievements.length,
        news: normalized.news.length,
        teachers: normalized.teachers.length,
        council: normalized.council.length
    };
}

function getLeaderboard(achievements) {
    const pointsMap = {};

    (achievements || []).forEach(achievement => {
        if (!achievement.student) return;
        pointsMap[achievement.student] = (pointsMap[achievement.student] || 0) + (Number(achievement.points) || 0);
    });

    return Object.keys(pointsMap)
        .map(name => ({ name, points: pointsMap[name] }))
        .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
}

function getTopStudent(data) {
    return getLeaderboard((data || {}).achievements)[0] || null;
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

function normalizeRole(role) {
    if (role === "leo_council") return "house_council";
    return role || "member";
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

function formatDate(value) {
    if (!value) return "Date TBA";
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
    });
}

function setText(selector, value) {
    document.querySelectorAll(selector).forEach(element => {
        element.textContent = value;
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
