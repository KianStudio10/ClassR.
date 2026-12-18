/* =====================================
   ClassR Admin Manager
   Version: 0.1.0
   ===================================== */

const AdminManager = (() => {

    function getCurrentUser() {
        const user = SessionManager.currentUser();

        if (!user) {
            throw new Error("ابتدا وارد حساب کاربری شوید.");
        }

        return user;
    }

    function checkPermission() {
        const user = getCurrentUser();

        if (!["manager", "owner"].includes(user.role)) {
            throw new Error("شما اجازه دسترسی به مدیریت را ندارید.");
        }

        return user;
    }

    async function getAllUsers() {
        checkPermission();

        const users = await BathManager.getAllAccounts();

        return users.map(user => ({
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            phone: user.phone,
            role: user.role,
            status: user.status,
            createdAt: user.createdAt
        }));
    }

    async function getUser(userId) {
        checkPermission();

        const users = await BathManager.getAllAccounts();

        const user = users.find(account =>
            account.id === userId
        );

        if (!user) {
            throw new Error("کاربر پیدا نشد.");
        }

        return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            phone: user.phone,
            role: user.role,
            status: user.status,
            createdAt: user.createdAt
        };
    }

    async function disableUser(userId) {
        const admin = checkPermission();

        if (admin.id === userId) {
            throw new Error("نمی‌توانید حساب خودتان را غیرفعال کنید.");
        }

        const target = await getUser(userId);

        if (target.role === "owner") {
            throw new Error("غیرفعال کردن حساب مالک مجاز نیست.");
        }

        return BathManager.disableAccount(userId);
    }

    async function enableUser(userId) {
        checkPermission();

        const target = await getUser(userId);

        if (target.role === "owner") {
            throw new Error("تغییر وضعیت حساب مالک مجاز نیست.");
        }

        return BathManager.enableAccount(userId);
    }

    async function getUserCount() {
        const users = await getAllUsers();

        const result = {
            total: users.length,
            students: 0,
            teachers: 0,
            managers: 0,
            owners: 0,
            active: 0,
            disabled: 0
        };

        users.forEach(user => {
            if (user.role === "student") result.students++;
            if (user.role === "teacher") result.teachers++;
            if (user.role === "manager") result.managers++;
            if (user.role === "owner") result.owners++;

            if (user.status === "active") result.active++;
            if (user.status === "disabled") result.disabled++;
        });

        return result;
    }

    return {
        getAllUsers,
        getUser,
        disableUser,
        enableUser,
        getUserCount
    };
})();
