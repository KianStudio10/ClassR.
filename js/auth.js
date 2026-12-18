/* =====================================
   ClassR Authentication System
   Version: 0.7.0
   KIAN STUDIO
   ===================================== */

document.addEventListener("DOMContentLoaded", () => {

    const registerForm = document.getElementById("registerForm");
    const loginForm = document.getElementById("loginForm");
    const message = document.getElementById("message");

    let isRegistering = false;
    let isLoggingIn = false;

    // =====================================
    // MESSAGE
    // =====================================

    function showMessage(text, success = false) {

        if (!message) return;

        message.textContent = text;

        message.style.color = success
            ? "#65D69A"
            : "#FF7777";
    }

    // =====================================
    // SYSTEM CHECK
    // =====================================

    function checkSystem() {

        if (!window.BathManager) {
            throw new Error(
                "سیستم حساب کاربری بارگذاری نشده است."
            );
        }

        if (!window.ValidationManager) {
            throw new Error(
                "سیستم اعتبارسنجی بارگذاری نشده است."
            );
        }

    }

    // =====================================
    // ACTIVITY
    // =====================================

    function recordActivity(action, data = {}) {

        try {

            if (
                window.ActivityManager &&
                typeof window.ActivityManager.record === "function"
            ) {
                window.ActivityManager.record(action, data);
            }

        } catch (error) {

            console.warn("Activity error:", error);

        }

    }

    // =====================================
    // SELECTED ROLE
    // =====================================

    function getSelectedRole() {

        if (
            window.ClassRRegistration &&
            typeof window.ClassRRegistration.getRole === "function"
        ) {
            return window.ClassRRegistration.getRole();
        }

        const activeRole = document.querySelector(".role.active");

        return activeRole?.dataset.role || "student";
    }

    // =====================================
    // ROLE NORMALIZER
    // =====================================

    function normalizeRole(role) {

        const value = String(role || "")
            .trim()
            .toLowerCase();

        const aliases = {

            student: "student",

            teacher: "teacher",

            manager: "manager",

            adkian: "adkian",
            admin: "adkian",
            administrator: "adkian",
            owner: "adkian"

        };

        return aliases[value] || null;

    }

    // =====================================
    // DASHBOARD ROUTES
    // =====================================

    function getDashboard(role) {

        const normalizedRole = normalizeRole(role);

        const routes = {

            student: "DashboardStudent.html",

            teacher: "DashboardTeacher.html",

            manager: "DashboardManager.html",

            adkian: "DashboardADkian.html"

        };

        return routes[normalizedRole] || null;

    }

    // =====================================
    // REGISTER
    // =====================================

    if (registerForm) {

        registerForm.addEventListener("submit", async event => {

            event.preventDefault();

            if (isRegistering) return;

            isRegistering = true;

            const submitButton = registerForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            try {

                checkSystem();

                if (!window.InvitationManager) {
                    throw new Error(
                        "سیستم دعوت بارگذاری نشده است."
                    );
                }

                showMessage("در حال ایجاد حساب...");

                const form = new FormData(registerForm);

                // Get role

                const selectedRole = getSelectedRole();

                const role = ValidationManager.role(
                    selectedRole
                );

                // Prepare account

                const data = {

                    firstName: ValidationManager.name(
                        form.get("firstName"),
                        "نام"
                    ),

                    lastName: ValidationManager.name(
                        form.get("lastName"),
                        "نام خانوادگی"
                    ),

                    phone: ValidationManager.phone(
                        form.get("phone")
                    ),

                    username: ValidationManager.username(
                        form.get("username")
                    ),

                    password: String(
                        form.get("password") || ""
                    ),

                    role: role,

                    inviteCode: String(
                        form.get("inviteCode") || ""
                    ).trim()

                };

                // Validate password

                ValidationManager.password(
                    data.password
                );

                // Validate invitation

                if (role !== "student") {

                    const validInvitation =
                        InvitationManager.validate(
                            data.inviteCode,
                            role
                        );

                    if (!validInvitation) {

                        throw new Error(
                            "کد دعوت برای نقش انتخاب‌شده معتبر نیست."
                        );

                    }

                }

                // Create account

                const result = await BathManager.createAccount(data);

                if (!result || !result.success) {

                    throw new Error(
                        result?.message ||
                        "ساخت حساب انجام نشد."
                    );

                }

                // Record activity

                recordActivity("register", {

                    username: result.username || data.username,

                    role: result.role || role

                });

                showMessage(
                    "حساب با موفقیت ساخته شد. اکنون وارد شوید.",
                    true
                );

                // Reset form

                registerForm.reset();

                // Reset selected role

                if (
                    window.ClassRRegistration &&
                    typeof window.ClassRRegistration.setRole === "function"
                ) {

                    window.ClassRRegistration.setRole("student");

                }

            } catch (error) {

                console.error("Register error:", error);

                showMessage(
                    error.message || "خطا در ثبت‌نام."
                );

            } finally {

                isRegistering = false;

                if (submitButton) {
                    submitButton.disabled = false;
                }

            }

        });

    }

    // =====================================
    // LOGIN
    // =====================================

    if (loginForm) {

        loginForm.addEventListener("submit", async event => {

            event.preventDefault();

            if (isLoggingIn) return;

            isLoggingIn = true;

            const submitButton = loginForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            try {

                checkSystem();

                if (!window.SessionManager) {

                    throw new Error(
                        "سیستم نشست کاربری بارگذاری نشده است."
                    );

                }

                showMessage(
                    "در حال بررسی اطلاعات..."
                );

                const form = new FormData(loginForm);

                // Read credentials

                const username = ValidationManager.username(
                    form.get("username")
                );

                const password = String(
                    form.get("password") || ""
                );

                ValidationManager.password(password);

                // Login

                const account = await BathManager.login(
                    username,
                    password
                );

                if (!account || !account.role) {

                    throw new Error(
                        "نام کاربری یا رمز عبور اشتباه است."
                    );

                }

                // Check account role

                const normalizedRole = normalizeRole(
                    account.role
                );

                if (!normalizedRole) {

                    throw new Error(
                        "نقش حساب کاربری معتبر نیست."
                    );

                }

                // Find dashboard

                const dashboard = getDashboard(
                    normalizedRole
                );

                if (!dashboard) {

                    throw new Error(
                        "داشبورد این حساب پیدا نشد."
                    );

                }

                // Create session

                SessionManager.createSession({

                    ...account,

                    role: normalizedRole

                });

                // Verify session

                const session = SessionManager.getSession();

                if (!session) {

                    throw new Error(
                        "نشست کاربری ایجاد نشد."
                    );

                }

                // Record activity

                recordActivity("login", {

                    username: account.username,

                    role: normalizedRole

                });

                showMessage(
                    "ورود موفقیت‌آمیز بود. در حال انتقال به داشبورد...",
                    true
                );

                // Redirect

                setTimeout(() => {

                    window.location.replace(dashboard);

                }, 500);

            } catch (error) {

                console.error("Login error:", error);

                showMessage(
                    error.message || "ورود ناموفق بود."
                );

            } finally {

                isLoggingIn = false;

                if (submitButton) {
                    submitButton.disabled = false;
                }

            }

        });

    }

});