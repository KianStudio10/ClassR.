/* =====================================
   ClassR Profile Manager
   Version: 0.1.0
   ===================================== */

const ProfileManager = (() => {

    function getCurrentUser() {

        const session = SessionManager.getSession();

        if (!session) {
            throw new Error("ابتدا وارد حساب شوید.");
        }

        return session;
    }

    async function getProfile() {

        const session = getCurrentUser();

        const account = await BathManager.getAllAccounts();

        const profile = account.find(
            item => item.id === session.id
        );

        if (!profile) {
            throw new Error("پروفایل پیدا نشد.");
        }

        return {
            id: profile.id,
            firstName: profile.firstName,
            lastName: profile.lastName,
            username: profile.username,
            phone: profile.phone,
            role: profile.role,
            createdAt: profile.createdAt,
            status: profile.status
        };
    }

    async function updateProfile(data) {

        const session = getCurrentUser();

        const changes = {};

        if (data.firstName !== undefined) {
            changes.firstName = String(data.firstName).trim();
        }

        if (data.lastName !== undefined) {
            changes.lastName = String(data.lastName).trim();
        }

        if (data.phone !== undefined) {
            changes.phone = String(data.phone).trim();
        }

        if (
            !changes.firstName ||
            !changes.lastName
        ) {
            throw new Error("نام و نام خانوادگی الزامی است.");
        }

        await BathManager.updateAccount(
            session.id,
            changes
        );

        return true;
    }

    return {
        getProfile,
        updateProfile
    };

})();

window.ProfileManager = ProfileManager;
