const HOUSE_CONFIG = {
    leo: {
        key: "leo",
        name: "Leo",
        label: "LEO House",
        colorName: "Yellow",
        color: "#f6c945",
        colorStrong: "#d69b00",
        glow: "rgba(246, 201, 69, 0.32)",
        url: "leo.html",
        crest: "L",
        motto: "Lead with courage. Rise with honor.",
        theme: "Solar confidence, discipline, and creative leadership."
    },
    taurus: {
        key: "taurus",
        name: "Taurus",
        label: "TAURUS House",
        colorName: "Red",
        color: "#ff3131",
        colorStrong: "#b51018",
        glow: "rgba(255, 49, 49, 0.35)",
        url: "taurus.html",
        crest: "T",
        motto: "Dare to do the right.",
        theme: "Strength, loyalty, resilience, and calm power."
    },
    aquarius: {
        key: "aquarius",
        name: "Aquarius",
        label: "AQUARIUS House",
        colorName: "Blue",
        color: "#35a7ff",
        colorStrong: "#1167b1",
        glow: "rgba(53, 167, 255, 0.32)",
        url: "aquarius.html",
        crest: "A",
        motto: "Think boldly. Lift everyone.",
        theme: "Innovation, clarity, teamwork, and service."
    },
    aries: {
        key: "aries",
        name: "Aries",
        label: "ARIES House",
        colorName: "Green",
        color: "#22c55e",
        colorStrong: "#0f7a3b",
        glow: "rgba(34, 197, 94, 0.32)",
        url: "aries.html",
        crest: "A",
        motto: "Move first. Finish strong.",
        theme: "Initiative, energy, focus, and brave action."
    }
};

const PROFILE_IMAGES = {
    teacher: "images/profile_teacher.png",
    male: "images/profile_male.png",
    female: "images/profile_female.png",
    hero: "images/leo_house_bg.png"
};

var HOUSE_DATA = {
    leo: {
        heroImage: PROFILE_IMAGES.hero,
        teachers: [
            {
                name: "Mr. Thomas Anderson",
                role: "House Master",
                class: "10A",
                phone: "+971 50 123 4567",
                img: PROFILE_IMAGES.teacher
            },
            {
                name: "Ms. Sarah Jenkins",
                role: "House Mistress",
                class: "9B",
                phone: "+971 50 765 4321",
                img: PROFILE_IMAGES.teacher
            }
        ],
        council: [
            { name: "Michael Chang", position: "President", grade: 12, gender: "M", img: PROFILE_IMAGES.male },
            { name: "Sophia Martinez", position: "President", grade: 12, gender: "F", img: PROFILE_IMAGES.female },
            { name: "Ethan Hunt", position: "Secretary", grade: 11, gender: "M", img: PROFILE_IMAGES.male },
            { name: "Isabella Rossi", position: "Secretary", grade: 11, gender: "F", img: PROFILE_IMAGES.female }
        ],
        achievements: [
            { student: "Michael Chang", event: "Interhouse Debate", position: "1st", points: 4, date: "2026-05-01" },
            { student: "Sophia Martinez", event: "Math Olympiad", position: "1st", points: 4, date: "2026-05-03" },
            { student: "Ethan Hunt", event: "Science Fair", position: "3rd", points: 2, date: "2026-05-04" },
            { student: "Emma Watson", event: "Art Competition", position: "Participation", points: 1, date: "2026-05-06" }
        ],
        studentsByClass: [
            {
                className: "Grade 12",
                students: [
                    { name: "Michael Chang", role: "house_council" },
                    { name: "Sophia Martinez", role: "house_council" },
                    { name: "Daniel Craig", role: "member" },
                    { name: "Halle Berry", role: "council" }
                ]
            },
            {
                className: "Grade 11",
                students: [
                    { name: "Ethan Hunt", role: "house_council" },
                    { name: "Isabella Rossi", role: "house_council" },
                    { name: "Tom Cruise", role: "member" },
                    { name: "Rebecca Ferguson", role: "class_rep" }
                ]
            },
            {
                className: "Grade 10",
                students: [
                    { name: "Liam O'Connor", role: "member" },
                    { name: "Chloe Kim", role: "council" },
                    { name: "Zendaya Coleman", role: "member" },
                    { name: "Tom Holland", role: "member" }
                ]
            }
        ],
        news: [
            {
                title: "Leo Debate Team Reaches Finals",
                date: "2026-06-02",
                description: "Leo speakers move into the final round after a composed and powerful semifinal performance."
            },
            {
                title: "Yellow Day Assembly",
                date: "2026-06-10",
                description: "Members will lead the morning assembly with house updates, recognitions, and service announcements."
            }
        ]
    },
    taurus: {
        heroImage: PROFILE_IMAGES.hero,
        teachers: [
            { name: "Mr. Adrian Mathews", role: "House Master", class: "11B", phone: "+971 50 222 1100", img: PROFILE_IMAGES.teacher },
            { name: "Ms. Priya Nair", role: "Assistant House Mentor", class: "8C", phone: "+971 50 222 1101", img: PROFILE_IMAGES.teacher }
        ],
        council: [
            { name: "Ryan Abraham", position: "President", grade: 12, gender: "M", img: PROFILE_IMAGES.male },
            { name: "Maya Fernandes", position: "Vice President", grade: 12, gender: "F", img: PROFILE_IMAGES.female },
            { name: "Arjun Mehta", position: "Secretary", grade: 11, gender: "M", img: PROFILE_IMAGES.male },
            { name: "Nora Thomas", position: "Sports Captain", grade: 10, gender: "F", img: PROFILE_IMAGES.female }
        ],
        achievements: [
            { student: "Ryan Abraham", event: "100m Sprint", position: "1st", points: 4, date: "2026-05-05" },
            { student: "Maya Fernandes", event: "Poster Design", position: "2nd", points: 3, date: "2026-05-07" },
            { student: "Arjun Mehta", event: "Quiz Bowl", position: "3rd", points: 2, date: "2026-05-08" },
            { student: "Nora Thomas", event: "Basketball Shootout", position: "1st", points: 4, date: "2026-05-09" }
        ],
        studentsByClass: [
            {
                className: "Grade 12",
                students: [
                    { name: "Ryan Abraham", role: "house_council" },
                    { name: "Maya Fernandes", role: "house_council" },
                    { name: "Ayaan Joseph", role: "member" },
                    { name: "Leah D'Souza", role: "council" }
                ]
            },
            {
                className: "Grade 11",
                students: [
                    { name: "Arjun Mehta", role: "house_council" },
                    { name: "Sara George", role: "class_rep" },
                    { name: "Ibrahim Khan", role: "member" },
                    { name: "Meera Iyer", role: "member" }
                ]
            },
            {
                className: "Grade 10",
                students: [
                    { name: "Nora Thomas", role: "house_council" },
                    { name: "Zain Malik", role: "class_rep" },
                    { name: "Rhea Kapoor", role: "member" },
                    { name: "Omar Farooq", role: "member" }
                ]
            }
        ],
        news: [
            {
                title: "Taurus Training Block Begins",
                date: "2026-05-15",
                description: "Red house athletes begin their focused practice cycle for the annual sports meet."
            },
            {
                title: "Service Drive Sign-ups",
                date: "2026-06-01",
                description: "Taurus members can register for the upcoming community service drive through their class reps."
            }
        ]
    },
    aquarius: {
        heroImage: PROFILE_IMAGES.hero,
        teachers: [
            { name: "Mr. Daniel Clarke", role: "House Master", class: "12C", phone: "+971 50 333 1200", img: PROFILE_IMAGES.teacher },
            { name: "Ms. Aisha Rahman", role: "House Mentor", class: "9A", phone: "+971 50 333 1201", img: PROFILE_IMAGES.teacher }
        ],
        council: [
            { name: "Neil Varghese", position: "President", grade: 12, gender: "M", img: PROFILE_IMAGES.male },
            { name: "Ava Wilson", position: "Vice President", grade: 12, gender: "F", img: PROFILE_IMAGES.female },
            { name: "Kabir Rao", position: "Secretary", grade: 11, gender: "M", img: PROFILE_IMAGES.male },
            { name: "Lina Ahmed", position: "Creative Lead", grade: 10, gender: "F", img: PROFILE_IMAGES.female }
        ],
        achievements: [
            { student: "Neil Varghese", event: "Robotics Challenge", position: "1st", points: 4, date: "2026-05-02" },
            { student: "Ava Wilson", event: "English Elocution", position: "2nd", points: 3, date: "2026-05-06" },
            { student: "Kabir Rao", event: "Chess", position: "2nd", points: 3, date: "2026-05-09" },
            { student: "Lina Ahmed", event: "Digital Art", position: "Participation", points: 1, date: "2026-05-10" }
        ],
        studentsByClass: [
            {
                className: "Grade 12",
                students: [
                    { name: "Neil Varghese", role: "house_council" },
                    { name: "Ava Wilson", role: "house_council" },
                    { name: "Yusuf Ali", role: "member" },
                    { name: "Sofia Lee", role: "council" }
                ]
            },
            {
                className: "Grade 11",
                students: [
                    { name: "Kabir Rao", role: "house_council" },
                    { name: "Diya Menon", role: "class_rep" },
                    { name: "Lucas Brown", role: "member" },
                    { name: "Hana Park", role: "member" }
                ]
            },
            {
                className: "Grade 10",
                students: [
                    { name: "Lina Ahmed", role: "house_council" },
                    { name: "Aarav Singh", role: "class_rep" },
                    { name: "Nina Bose", role: "member" },
                    { name: "Adam Scott", role: "member" }
                ]
            }
        ],
        news: [
            {
                title: "Aquarius Innovation Week",
                date: "2026-05-22",
                description: "Blue house launches a week of STEM challenges, design tasks, and idea pitches."
            },
            {
                title: "Mind Games Practice",
                date: "2026-06-04",
                description: "Chess, quiz, and puzzle teams will meet after school for strategy sessions."
            }
        ]
    },
    aries: {
        heroImage: PROFILE_IMAGES.hero,
        teachers: [
            { name: "Mr. Kareem Haddad", role: "House Master", class: "10D", phone: "+971 50 444 1300", img: PROFILE_IMAGES.teacher },
            { name: "Ms. Elena Costa", role: "House Mentor", class: "8A", phone: "+971 50 444 1301", img: PROFILE_IMAGES.teacher }
        ],
        council: [
            { name: "Owen Patrick", position: "President", grade: 12, gender: "M", img: PROFILE_IMAGES.male },
            { name: "Anika Sharma", position: "Vice President", grade: 12, gender: "F", img: PROFILE_IMAGES.female },
            { name: "Rafael Cruz", position: "Secretary", grade: 11, gender: "M", img: PROFILE_IMAGES.male },
            { name: "Mina Patel", position: "Activities Lead", grade: 10, gender: "F", img: PROFILE_IMAGES.female }
        ],
        achievements: [
            { student: "Owen Patrick", event: "Football Skills", position: "1st", points: 4, date: "2026-05-03" },
            { student: "Anika Sharma", event: "Extempore Speech", position: "3rd", points: 2, date: "2026-05-06" },
            { student: "Rafael Cruz", event: "Relay Race", position: "2nd", points: 3, date: "2026-05-08" },
            { student: "Mina Patel", event: "Dance Battle", position: "1st", points: 4, date: "2026-05-10" }
        ],
        studentsByClass: [
            {
                className: "Grade 12",
                students: [
                    { name: "Owen Patrick", role: "house_council" },
                    { name: "Anika Sharma", role: "house_council" },
                    { name: "Grace Miller", role: "member" },
                    { name: "Hamza Noor", role: "council" }
                ]
            },
            {
                className: "Grade 11",
                students: [
                    { name: "Rafael Cruz", role: "house_council" },
                    { name: "Kiara Shah", role: "class_rep" },
                    { name: "Mateo Silva", role: "member" },
                    { name: "Alia Hassan", role: "member" }
                ]
            },
            {
                className: "Grade 10",
                students: [
                    { name: "Mina Patel", role: "house_council" },
                    { name: "Eli Carter", role: "class_rep" },
                    { name: "Tara Nambiar", role: "member" },
                    { name: "Samir Das", role: "member" }
                ]
            }
        ],
        news: [
            {
                title: "Aries Activity Sprint",
                date: "2026-05-18",
                description: "Green house opens a fast-paced challenge series for teamwork, fitness, and leadership."
            },
            {
                title: "Class Rep Huddle",
                date: "2026-06-08",
                description: "Aries class reps will meet to plan participation targets for the next interhouse cycle."
            }
        ]
    }
};

var LEO_DATA = HOUSE_DATA.leo;
