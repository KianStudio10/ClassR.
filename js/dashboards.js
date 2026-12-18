/* =====================================
   ClassR Management Dashboards
   Version: 1.0.0
   ===================================== */

document.addEventListener("DOMContentLoaded", () => {

    if (!window.SessionManager) {
        window.location.replace("login.html");
        return;
    }

    const session = SessionManager.getSession();

    if (!session) {
        window.location.replace("login.html");
        return;
    }

    const pageRole = document.body.dataset.role;

    const rolePermissions = {
        manager: ["manager"],
        adkian: ["adkian", "admin", "administrator", "owner"]
    };

    const allowedRoles = rolePermissions[pageRole];

    if (!allowedRoles || !allowedRoles.includes(session.role)) {
        window.location.replace("index.html");
        return;
    }

    // User information

    const firstName = session.firstName || "کاربر";
    const lastName = session.lastName || "";

    const fullName = `${firstName} ${lastName}`.trim();

    const userName = document.getElementById("userName");
    const welcomeName = document.getElementById("welcomeName");
    const userAvatar = document.getElementById("userAvatar");

    const accountUsername = document.getElementById("accountUsername");
    const accountFullName = document.getElementById("accountFullName");

    if (userName) {
        userName.textContent = fullName;
    }

    if (welcomeName) {
        welcomeName.textContent = firstName;
    }

    if (userAvatar) {
        userAvatar.textContent = firstName.charAt(0);
    }

    if (accountUsername) {
        accountUsername.textContent = session.username || "---";
    }

    if (accountFullName) {
        accountFullName.textContent = fullName;
    }

    // Logout

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {

            if (confirm("آیا از حساب خود خارج می‌شوید؟")) {
                SessionManager.logout();
            }

        });
    }

    // Navigation

    document.querySelectorAll(".nav-item[href^='#']").forEach(link => {

        link.addEventListener("click", () => {

            document.querySelectorAll(".nav-item").forEach(item => {
                item.classList.remove("active");
            });

            link.classList.add("active");

        });

    });

    // Management statistics

    /*
       آمار واقعی زمانی نمایش داده می‌شود که
       پایگاه داده مشترک و API مدیریتی داشته باشیم.
       در حال حاضر عدد صفر به معنی نبود اطلاعات
       متصل‌شده است، نه لزوماً نبود کاربر.
    */

    console.info("ClassR dashboard loaded:", pageRole);

});