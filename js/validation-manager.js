/* =====================================
   ClassR Validation Manager
   Version: 0.1.0
   ===================================== */

const ValidationManager = (() => {

    function required(value, fieldName) {
        if (!value || !String(value).trim()) {
            throw new Error(fieldName + " الزامی است.");
        }
    }

    function username(value) {

        required(value, "نام کاربری");

        const normalized = String(value).trim().toLowerCase();

        if (!/^[a-z0-9._-]{3,30}$/.test(normalized)) {
            throw new Error(
                "نام کاربری باید ۳ تا ۳۰ کاراکتر و شامل حروف انگلیسی، عدد، نقطه، خط تیره یا زیرخط باشد."
            );
        }

        return normalized;
    }

    function password(value) {

        required(value, "رمز عبور");

        if (value.length < 8) {
            throw new Error("رمز عبور باید حداقل ۸ کاراکتر باشد.");
        }

        if (value.length > 128) {
            throw new Error("رمز عبور بیش از حد طولانی است.");
        }

        return true;
    }

    function name(value, fieldName) {

        required(value, fieldName);

        const normalized = String(value).trim();

        if (normalized.length < 2 || normalized.length > 60) {
            throw new Error(fieldName + " باید بین ۲ تا ۶۰ کاراکتر باشد.");
        }

        return normalized;
    }

    function phone(value) {

        if (!value) return "";

        const normalized = String(value).trim();

        if (!/^[+0-9\s()-]{7,20}$/.test(normalized)) {
            throw new Error("شماره تلفن معتبر نیست.");
        }

        return normalized;
    }

    function role(value) {

        const allowed = ["student", "teacher", "manager"];

        if (!allowed.includes(value)) {
            throw new Error("نقش انتخاب‌شده معتبر نیست.");
        }

        return value;
    }

    return {
        required,
        username,
        password,
        name,
        phone,
        role
    };

})();

window.ValidationManager = ValidationManager;
