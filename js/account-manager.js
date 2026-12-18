/* =====================================
   ClassR Account Manager
   Version: 0.1.0
   ===================================== */

const AccountManager = (() => {

    // -----------------------------
    // Dependencies
    // -----------------------------

    function checkManager() {

        if (!window.BathManager) {
            throw new Error(
                "سیستم مدیریت اطلاعات حساب بارگذاری نشده است."
            );
        }
    }

    // -----------------------------
    // Find Account
    // -----------------------------

    async function find(username) {

        checkManager();

        if (!username || !username.trim()) {
            return null;
        }

        return await BathManager.findAccount(
            username.trim().toLowerCase()
        );
    }

    // -----------------------------
    // Check Username
    // -----------------------------

    async function usernameExists(username) {

        const account = await find(username);

        return account !== null;
    }

    // -----------------------------
    // Get All Accounts
    // -----------------------------

    async function getAll() {

        checkManager();

        return await BathManager.getAllAccounts();
    }

    // -----------------------------
    // Update Account
    // -----------------------------

    async function update(id, changes) {

        checkManager();

        const allowedFields = [
            "firstName",
            "lastName",
            "phone"
        ];

        const safeChanges = {};

        for (const field of allowedFields) {

            if (Object.prototype.hasOwnProperty.call(
                changes,
                field
            )) {

                safeChanges[field] =
                    String(changes[field]).trim();

            }
        }

        if (Object.keys(safeChanges).length === 0) {
            throw new Error("اطلاعات جدیدی برای ثبت وجود ندارد.");
        }

        return await BathManager.updateAccount(
            id,
            safeChanges
        );
    }

    // -----------------------------
    // Change Password
    // -----------------------------

    async function changePassword(
        id,
        currentPassword,
        newPassword
    ) {

        checkManager();

        if (!newPassword || newPassword.length < 8) {

            throw new Error(
                "رمز عبور جدید باید حداقل ۸ کاراکتر باشد."
            );

        }

        return await BathManager.changePassword(
            id,
            currentPassword,
            newPassword
        );
    }

    // -----------------------------
    // Delete Account
    // -----------------------------

    async function remove(id) {

        checkManager();

        if (!id) {
            throw new Error("شناسه حساب معتبر نیست.");
        }

        return await BathManager.deleteAccount(id);
    }

    // -----------------------------
    // Export API
    // -----------------------------

    return {

        find,

        usernameExists,

        getAll,

        update,

        changePassword,

        remove

    };

})();

window.AccountManager = AccountManager;
