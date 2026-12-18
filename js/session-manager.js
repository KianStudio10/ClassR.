/* =====================================
   ClassR Session Manager
   Version: 0.2.0
   KIAN STUDIO
   ===================================== */

const SessionManager = (() => {

    const SESSION_KEY = "classr_session";
    const SESSION_DURATION = 8 * 60 * 60 * 1000;

    function normalizeRole(role) {
        return String(role || "")
            .trim()
            .toLowerCase();
    }

    function createSession(account) {

        if (!account || !account.username || !account.role) {
            throw new Error("اطلاعات حساب برای ایجاد نشست کامل نیست.");
        }

        const now = Date.now();

        const session = {
            id: account.id || null,
            username: account.username,
            role: normalizeRole(account.role),
            firstName: account.firstName || "",
            lastName: account.lastName || "",
            subject: account.subject || "",
            position: account.position || "",
            createdAt: now,
            expiresAt: now + SESSION_DURATION
        };

        try {
            sessionStorage.setItem(
                SESSION_KEY,
                JSON.stringify(session)
            );
        } catch (error) {
            throw new Error("ذخیره نشست کاربری امکان‌پذیر نیست.");
        }

        return session;
    }

    function getSession() {

        let saved;

        try {
            saved = sessionStorage.getItem(SESSION_KEY);
        } catch {
            return null;
        }

        if (!saved) return null;

        try {

            const session = JSON.parse(saved);

            if (
                !session ||
                !session.username ||
                !session.role ||
                !session.expiresAt ||
                Date.now() >= session.expiresAt
            ) {
                clearSession();
                return null;
            }

            return session;

        } catch {
            clearSession();
            return null;
        }
    }

    function clearSession() {
        try {
            sessionStorage.removeItem(SESSION_KEY);
        } catch (error) {
            console.error(error);
        }
    }

    function isLoggedIn() {
        return getSession() !== null;
    }

    function requireLogin() {

        if (!isLoggedIn()) {
            window.location.replace("login.html");
            return false;
        }

        return true;
    }

    function hasRole(allowedRoles) {

        const session = getSession();

        if (!session) return false;

        const role = normalizeRole(session.role);

        if (
            ["adkian", "admin", "administrator", "owner"].includes(role)
        ) {
            return true;
        }

        return allowedRoles
            .map(normalizeRole)
            .includes(role);
    }

    function requireRole(allowedRoles) {

        if (!requireLogin()) return false;

        if (!hasRole(allowedRoles)) {
            window.location.replace("index.html");
            return false;
        }

        return true;
    }

    function logout() {

        clearSession();
        window.location.replace("login.html");
    }

    function currentUser() {
        return getSession();
    }

    return {
        createSession,
        getSession,
        isLoggedIn,
        requireLogin,
        hasRole,
        requireRole,
        currentUser,
        logout
    };

})();

window.SessionManager = SessionManager;