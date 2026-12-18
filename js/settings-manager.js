/* =====================================
   ClassR Settings Manager
   Version: 0.1.0
   ===================================== */

const SettingsManager = (() => {

    const STORAGE_KEY = "classr_settings";

    const DEFAULT_SETTINGS = {
        language: "fa",
        theme: "dark",

        notifications: {
            enabled: true,
            sound: true,
            messages: true,
            classroom: true
        },

        privacy: {
            showOnlineStatus: true,
            allowPrivateMessages: true
        },

        accessibility: {
            animations: true,
            compactMode: false
        }
    };

    function getCurrentUser() {
        const user = SessionManager.currentUser();

        if (!user) {
            throw new Error("ابتدا وارد حساب کاربری شوید.");
        }

        return user;
    }

    function getStorage() {
        const user = getCurrentUser();

        try {
            const all = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "{}"
            );

            return all[user.id] || structuredClone(DEFAULT_SETTINGS);

        } catch {
            return structuredClone(DEFAULT_SETTINGS);
        }
    }

    function saveStorage(settings) {
        const user = getCurrentUser();

        const all = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "{}"
        );

        all[user.id] = settings;

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(all)
        );

        return settings;
    }

    function getSettings() {
        return getStorage();
    }

    function updateSetting(section, key, value) {
        const settings = getStorage();

        if (!Object.prototype.hasOwnProperty.call(settings, section)) {
            throw new Error("بخش تنظیمات معتبر نیست.");
        }

        if (
            !Object.prototype.hasOwnProperty.call(
                settings[section],
                key
            )
        ) {
            throw new Error("تنظیم موردنظر پیدا نشد.");
        }

        settings[section][key] = value;

        return saveStorage(settings);
    }

    function updateMultiple(updates) {
        if (!updates || typeof updates !== "object") {
            throw new Error("اطلاعات تنظیمات معتبر نیست.");
        }

        const settings = getStorage();

        for (const section of Object.keys(updates)) {
            if (
                !Object.prototype.hasOwnProperty.call(
                    settings,
                    section
                )
            ) {
                continue;
            }

            if (
                typeof updates[section] !== "object" ||
                updates[section] === null
            ) {
                continue;
            }

            for (const key of Object.keys(updates[section])) {
                if (
                    Object.prototype.hasOwnProperty.call(
                        settings[section],
                        key
                    )
                ) {
                    settings[section][key] = updates[section][key];
                }
            }
        }

        return saveStorage(settings);
    }

    function resetSettings() {
        return saveStorage(
            structuredClone(DEFAULT_SETTINGS)
        );
    }

    return {
        getSettings,
        updateSetting,
        updateMultiple,
        resetSettings
    };
})();
