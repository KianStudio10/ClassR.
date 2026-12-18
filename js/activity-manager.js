/* =====================================
   ClassR Activity Manager
   Version: 0.1.0
   ===================================== */

const ActivityManager = (() => {

    const STORAGE_KEY = "classr_activity";
    const MAX_RECORDS = 200;

    function read() {

        try {
            return JSON.parse(
                localStorage.getItem(STORAGE_KEY) || "[]"
            );
        } catch {
            return [];
        }
    }

    function record(action, details = {}) {

        const allowedActions = [
            "register",
            "login",
            "logout",
            "profile_update",
            "password_change",
            "account_delete"
        ];

        if (!allowedActions.includes(action)) {
            throw new Error("نوع فعالیت معتبر نیست.");
        }

        const records = read();

        records.push({
            action,
            details,
            timestamp: new Date().toISOString()
        });

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(records.slice(-MAX_RECORDS))
        );

        return true;
    }

    function getAll() {
        return read();
    }

    function clear() {
        localStorage.removeItem(STORAGE_KEY);
    }

    return {
        record,
        getAll,
        clear
    };

})();

window.ActivityManager = ActivityManager;
