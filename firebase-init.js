/*
    Firebase setup for four separate house websites.

    Fast path:
    - Leave each house config as null and all houses use DEFAULT_FIREBASE_CONFIG
      with separate database branches: houses/leo, houses/taurus, houses/aquarius, houses/aries.

    Four-project path:
    - Replace the null value for each house with that house's own Firebase web app config.
      The same public/admin files will then read and write to four different Firebase projects.
*/

const DEFAULT_FIREBASE_CONFIG = {
    apiKey: "AIzaSyBOrz9bOr7Os3201e-VP0_jWf086B4cdQs",
    authDomain: "leo-house.firebaseapp.com",
    databaseURL: "https://leo-house-default-rtdb.firebaseio.com",
    projectId: "leo-house",
    storageBucket: "leo-house.firebasestorage.app",
    messagingSenderId: "1020954822712",
    appId: "1:1020954822712:web:5ca735126b502d07e97ecd",
    measurementId: "G-35WJDW9MBL"
};

const HOUSE_FIREBASE_CONFIGS = {
    leo: null,
    taurus: null,
    aquarius: null,
    aries: null
};

const HOUSE_DATABASE_PATHS = {
    leo: "houses/leo",
    taurus: "houses/taurus",
    aquarius: "houses/aquarius",
    aries: "houses/aries"
};

const ADMIN_AUTH_MODE = "firebase-or-setup-password";
const SETUP_ADMIN_PASSWORD = "roars";

(function initHouseFirebase() {
    const appCache = {};

    function getConfig(houseKey) {
        return HOUSE_FIREBASE_CONFIGS[houseKey] || DEFAULT_FIREBASE_CONFIG;
    }

    function usesDedicatedProject(houseKey) {
        return Boolean(HOUSE_FIREBASE_CONFIGS[houseKey]);
    }

    function getApp(houseKey) {
        if (!window.firebase || !firebase.initializeApp) {
            throw new Error("Firebase SDK is not loaded.");
        }

        const normalizedHouse = HOUSE_CONFIG[houseKey] ? houseKey : "taurus";
        const cacheKey = usesDedicatedProject(normalizedHouse) ? normalizedHouse : "default";

        if (appCache[cacheKey]) {
            return appCache[cacheKey];
        }

        const existingApp = firebase.apps.find(app => app.name === cacheKey);
        if (existingApp) {
            appCache[cacheKey] = existingApp;
            return existingApp;
        }

        const config = getConfig(normalizedHouse);
        appCache[cacheKey] = firebase.initializeApp(config, cacheKey);
        return appCache[cacheKey];
    }

    function getDatabase(houseKey) {
        return firebase.database(getApp(houseKey));
    }

    function getHouseRef(houseKey) {
        const normalizedHouse = HOUSE_CONFIG[houseKey] ? houseKey : "taurus";
        return getDatabase(normalizedHouse).ref(HOUSE_DATABASE_PATHS[normalizedHouse]);
    }

    function getAuth(houseKey) {
        if (!firebase.auth) return null;
        return firebase.auth(getApp(houseKey));
    }

    function getFirebaseTarget(houseKey) {
        const config = getConfig(houseKey);
        return {
            projectId: config.projectId || "unknown-project",
            databaseURL: config.databaseURL || "missing-database-url",
            path: HOUSE_DATABASE_PATHS[houseKey] || "houses/taurus",
            dedicatedProject: usesDedicatedProject(houseKey)
        };
    }

    window.HouseFirebase = {
        getApp,
        getDatabase,
        getHouseRef,
        getAuth,
        getFirebaseTarget,
        authMode: ADMIN_AUTH_MODE,
        setupPassword: SETUP_ADMIN_PASSWORD
    };
})();
