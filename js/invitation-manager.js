/* =====================================
   ClassR Invitation Manager
   Version: 0.2.0
   PTM.src Integration
   ===================================== */

const InvitationManager = (() => {

    // =====================================
    // TEACHER CODES
    // =====================================

    const TEACHER_CODES = {

        "1": "ریاضی",
        "2": "علوم",
        "4": "تفکر و سبک زندگی",
        "5": "عربی",
        "6": "فارسی",
        "7": "زبان",
        "8": "ورزش",
        "9": "کار و فناوری",
        "10": "نگارش",
        "11": "فرهنگ و هنر",
        "12": "پیام‌های آسمانی",
        "13": "مطالعات",
        "14": "قرآن"

    };


    // =====================================
    // MANAGEMENT CODES
    // =====================================

    const MANAGER_CODES = {

        "1": "معاون",
        "2": "معاون",
        "3": "معاون",
        "4": "پشتیبانی",
        "5": "پشتیبانی",
        "6": "مدیر"

    };


    // =====================================
    // VALIDATE INVITATION
    // =====================================

    function validate(code, role) {

        if (!code || !role) {
            return false;
        }

        const normalizedCode = String(code).trim();

        if (role === "teacher") {
            return Object.prototype.hasOwnProperty.call(
                TEACHER_CODES,
                normalizedCode
            );
        }

        if (role === "manager") {
            return Object.prototype.hasOwnProperty.call(
                MANAGER_CODES,
                normalizedCode
            );
        }

        return role === "student";

    }


    // =====================================
    // GET INVITATION INFORMATION
    // =====================================

    function getDetails(code, role) {

        if (!validate(code, role)) {
            return null;
        }

        const normalizedCode = String(code).trim();

        if (role === "teacher") {

            return {
                role: "teacher",
                code: normalizedCode,
                subject: TEACHER_CODES[normalizedCode],
                position: null
            };

        }

        if (role === "manager") {

            return {
                role: "manager",
                code: normalizedCode,
                subject: null,
                position: MANAGER_CODES[normalizedCode]
            };

        }

        return {
            role: "student",
            code: null,
            subject: null,
            position: null
        };

    }


    // =====================================
    // CONSUME
    // =====================================

    // کدهای PTM مشترک هستند و یک‌بارمصرف نیستند.

    function consume(code, role) {

        return validate(code, role);

    }


    // =====================================
    // PUBLIC API
    // =====================================

    return {

        validate,
        getDetails,
        consume

    };

})();

window.InvitationManager = InvitationManager;