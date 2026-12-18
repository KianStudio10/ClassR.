/* =====================================
   ClassR - Bath Account Manager
   Version: 0.3.0
   KIAN STUDIO
   ===================================== */

const BathManager = (() => {

    const DB_NAME = "ClassR_Database";
    const DB_VERSION = 1;
    const STORE_NAME = "accounts";

    // =====================================
    // DATABASE
    // =====================================

    function openDatabase() {

        return new Promise((resolve, reject) => {

            if (!window.indexedDB) {
                reject(new Error("مرورگر از IndexedDB پشتیبانی نمی‌کند."));
                return;
            }

            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = event => {

                const db = event.target.result;

                if (!db.objectStoreNames.contains(STORE_NAME)) {

                    const store = db.createObjectStore(
                        STORE_NAME,
                        { keyPath: "id" }
                    );

                    store.createIndex(
                        "username",
                        "username",
                        { unique: true }
                    );

                }

            };

            request.onsuccess = () => resolve(request.result);

            request.onerror = () => reject(request.error);

        });

    }

    // =====================================
    // HELPERS
    // =====================================

    function normalizeUsername(username) {

        return String(username || "")
            .trim()
            .toLowerCase();

    }

    function generateId() {

        if (crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return Date.now() + "-" + Math.random().toString(36).slice(2);

    }

    async function getAccountById(id) {

        const db = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(STORE_NAME, "readonly");

            const request = transaction
                .objectStore(STORE_NAME)
                .get(id);

            let result = null;

            request.onsuccess = () => {
                result = request.result || null;
            };

            transaction.oncomplete = () => {
                db.close();
                resolve(result);
            };

            transaction.onerror = () => {
                db.close();
                reject(transaction.error);
            };

        });

    }

    async function getAccountByUsername(username) {

        const db = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(STORE_NAME, "readonly");

            const request = transaction
                .objectStore(STORE_NAME)
                .index("username")
                .get(normalizeUsername(username));

            let result = null;

            request.onsuccess = () => {
                result = request.result || null;
            };

            transaction.oncomplete = () => {
                db.close();
                resolve(result);
            };

            transaction.onerror = () => {
                db.close();
                reject(transaction.error);
            };

        });

    }

    // =====================================
    // PASSWORD SECURITY
    // =====================================

    function createSalt() {

        const salt = crypto.getRandomValues(
            new Uint8Array(16)
        );

        return Array.from(salt)
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");

    }

    async function hashPassword(password, salt) {

        const encoder = new TextEncoder();

        const key = await crypto.subtle.importKey(
            "raw",
            encoder.encode(password),
            "PBKDF2",
            false,
            ["deriveBits"]
        );

        const saltBytes = new Uint8Array(
            salt.match(/.{2}/g).map(byte => parseInt(byte, 16))
        );

        const result = await crypto.subtle.deriveBits(
            {
                name: "PBKDF2",
                salt: saltBytes,
                iterations: 310000,
                hash: "SHA-256"
            },
            key,
            256
        );

        return Array.from(new Uint8Array(result))
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");

    }

    // =====================================
    // CREATE ACCOUNT
    // =====================================

    async function createAccount(data) {

        if (!data || typeof data !== "object") {
            throw new Error("اطلاعات حساب معتبر نیست.");
        }

        if (!data.firstName || !data.lastName) {
            throw new Error("نام و نام خانوادگی الزامی است.");
        }

        if (!data.username || data.username.trim().length < 3) {
            throw new Error("نام کاربری باید حداقل ۳ کاراکتر باشد.");
        }

        if (!data.password || data.password.length < 8) {
            throw new Error("رمز عبور باید حداقل ۸ کاراکتر باشد.");
        }

        const allowedRoles = ["student", "teacher", "manager"];

        if (!allowedRoles.includes(data.role)) {
            throw new Error("نقش انتخاب‌شده معتبر نیست.");
        }

        // ---------------------------------
        // INVITATION VALIDATION
        // ---------------------------------

        let invitationDetails = {
            role: "student",
            code: null,
            subject: null,
            position: null
        };

        if (data.role !== "student") {

            if (!window.InvitationManager) {
                throw new Error("سیستم دعوت بارگذاری نشده است.");
            }

            invitationDetails = InvitationManager.getDetails(
                data.inviteCode,
                data.role
            );

            if (!invitationDetails) {
                throw new Error("کد دعوت معتبر نیست.");
            }

        }

        // ---------------------------------
        // USERNAME
        // ---------------------------------

        const username = normalizeUsername(data.username);

        const existing = await getAccountByUsername(username);

        if (existing) {
            throw new Error("این نام کاربری قبلاً ثبت شده است.");
        }

        // ---------------------------------
        // PASSWORD
        // ---------------------------------

        const salt = createSalt();

        const passwordHash = await hashPassword(
            data.password,
            salt
        );

        // ---------------------------------
        // ACCOUNT DATA
        // ---------------------------------

        const account = {

            id: generateId(),

            firstName: String(data.firstName).trim(),

            lastName: String(data.lastName).trim(),

            phone: String(data.phone || "").trim(),

            username,

            role: data.role,

            subject: invitationDetails.subject,

            position: invitationDetails.position,

            invitationCode: invitationDetails.code,

            passwordSalt: salt,

            passwordHash,

            status: "active",

            createdAt: new Date().toISOString(),

            updatedAt: new Date().toISOString(),

            version: "0.3.0"

        };

        // ---------------------------------
        // SAVE
        // ---------------------------------

        const db = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                "readwrite"
            );

            transaction.objectStore(STORE_NAME).add(account);

            transaction.oncomplete = () => {

                db.close();

                resolve({
                    success: true,
                    id: account.id,
                    username: account.username,
                    role: account.role
                });

            };

            transaction.onerror = () => {

                db.close();

                if (
                    transaction.error &&
                    transaction.error.name === "ConstraintError"
                ) {

                    reject(
                        new Error("این نام کاربری قبلاً ثبت شده است.")
                    );

                } else {

                    reject(transaction.error);

                }

            };

        });

    }

    // =====================================
    // LOGIN
    // =====================================

    async function login(username, password) {

        const account = await getAccountByUsername(username);

        if (!account) {
            throw new Error("حساب کاربری پیدا نشد.");
        }

        if (account.status === "disabled") {
            throw new Error("این حساب غیرفعال شده است.");
        }

        const hash = await hashPassword(
            password,
            account.passwordSalt
        );

        if (hash !== account.passwordHash) {
            throw new Error("رمز عبور اشتباه است.");
        }

        return {

            success: true,

            id: account.id,

            username: account.username,

            role: account.role,

            firstName: account.firstName,

            lastName: account.lastName,

            phone: account.phone,

            subject: account.subject || null,

            position: account.position || null

        };

    }

    // =====================================
    // FIND ACCOUNT
    // =====================================

    async function findAccount(username) {
        return await getAccountByUsername(username);
    }

    // =====================================
    // GET ALL ACCOUNTS
    // =====================================

    async function getAllAccounts() {

        const db = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(STORE_NAME, "readonly");

            const request = transaction
                .objectStore(STORE_NAME)
                .getAll();

            let accounts = [];

            request.onsuccess = () => {
                accounts = request.result || [];
            };

            transaction.oncomplete = () => {
                db.close();
                resolve(accounts);
            };

            transaction.onerror = () => {
                db.close();
                reject(transaction.error);
            };

        });

    }

    // =====================================
    // UPDATE ACCOUNT
    // =====================================

    async function updateAccount(id, changes) {

        const allowedFields = [
            "firstName",
            "lastName",
            "phone"
        ];

        const safeChanges = {};

        for (const field of allowedFields) {

            if (
                Object.prototype.hasOwnProperty.call(changes, field)
            ) {

                safeChanges[field] =
                    String(changes[field]).trim();

            }

        }

        if (Object.keys(safeChanges).length === 0) {
            throw new Error("اطلاعات جدیدی وجود ندارد.");
        }

        const db = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                "readwrite"
            );

            const store = transaction.objectStore(STORE_NAME);

            const request = store.get(id);

            let updated = false;

            request.onsuccess = () => {

                const account = request.result;

                if (!account) return;

                Object.assign(account, safeChanges);

                account.updatedAt = new Date().toISOString();

                store.put(account);

                updated = true;

            };

            transaction.oncomplete = () => {

                db.close();

                if (!updated) {
                    reject(new Error("حساب پیدا نشد."));
                    return;
                }

                resolve(true);

            };

            transaction.onerror = () => {

                db.close();

                reject(transaction.error);

            };

        });

    }

    // =====================================
    // CHANGE PASSWORD
    // =====================================

    async function changePassword(id, currentPassword, newPassword) {

        if (!newPassword || newPassword.length < 8) {
            throw new Error("رمز عبور جدید باید حداقل ۸ کاراکتر باشد.");
        }

        const account = await getAccountById(id);

        if (!account) {
            throw new Error("حساب پیدا نشد.");
        }

        const currentHash = await hashPassword(
            currentPassword,
            account.passwordSalt
        );

        if (currentHash !== account.passwordHash) {
            throw new Error("رمز عبور فعلی اشتباه است.");
        }

        const newSalt = createSalt();

        const newHash = await hashPassword(
            newPassword,
            newSalt
        );

        const db = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                "readwrite"
            );

            const store = transaction.objectStore(STORE_NAME);

            const request = store.get(id);

            let updated = false;

            request.onsuccess = () => {

                const latest = request.result;

                if (!latest) return;

                if (latest.passwordHash !== account.passwordHash) {
                    return;
                }

                latest.passwordSalt = newSalt;

                latest.passwordHash = newHash;

                latest.updatedAt = new Date().toISOString();

                store.put(latest);

                updated = true;

            };

            transaction.oncomplete = () => {

                db.close();

                if (!updated) {
                    reject(new Error("تغییر رمز عبور انجام نشد."));
                    return;
                }

                resolve(true);

            };

            transaction.onerror = () => {

                db.close();

                reject(transaction.error);

            };

        });

    }

    // =====================================
    // DELETE ACCOUNT
    // =====================================

    async function deleteAccount(id) {

        const db = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                "readwrite"
            );

            transaction.objectStore(STORE_NAME).delete(id);

            transaction.oncomplete = () => {
                db.close();
                resolve(true);
            };

            transaction.onerror = () => {
                db.close();
                reject(transaction.error);
            };

        });

    }

    // =====================================
    // ACCOUNT STATUS
    // =====================================

    async function setAccountStatus(id, status) {

        if (!["active", "disabled"].includes(status)) {
            throw new Error("وضعیت حساب معتبر نیست.");
        }

        const db = await openDatabase();

        return new Promise((resolve, reject) => {

            const transaction = db.transaction(
                STORE_NAME,
                "readwrite"
            );

            const store = transaction.objectStore(STORE_NAME);

            const request = store.get(id);

            let updated = false;

            request.onsuccess = () => {

                const account = request.result;

                if (!account) return;

                account.status = status;

                account.updatedAt = new Date().toISOString();

                store.put(account);

                updated = true;

            };

            transaction.oncomplete = () => {

                db.close();

                if (!updated) {
                    reject(new Error("حساب پیدا نشد."));
                    return;
                }

                resolve(true);

            };

            transaction.onerror = () => {

                db.close();

                reject(transaction.error);

            };

        });

    }

    async function disableAccount(id) {
        return await setAccountStatus(id, "disabled");
    }

    async function enableAccount(id) {
        return await setAccountStatus(id, "active");
    }

    // =====================================
    // EXPORT BATH
    // =====================================

    async function exportBath(id) {

        const account = await getAccountById(id);

        if (!account) {
            throw new Error("حساب پیدا نشد.");
        }

        const safeAccount = {

            id: account.id,

            firstName: account.firstName,

            lastName: account.lastName,

            username: account.username,

            role: account.role,

            subject: account.subject,

            position: account.position,

            status: account.status,

            createdAt: account.createdAt,

            version: account.version

        };

        const fileData = {

            format: "ClassR.Bath",

            version: "1.0",

            account: safeAccount,

            exportedAt: new Date().toISOString()

        };

        const blob = new Blob(
            [JSON.stringify(fileData, null, 4)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = account.username + ".Bath";

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        return true;

    }

    // =====================================
    // PUBLIC API
    // =====================================

    return {

        createAccount,
        login,
        findAccount,
        getAllAccounts,
        updateAccount,
        changePassword,
        deleteAccount,
        disableAccount,
        enableAccount,
        exportBath

    };

})();

window.BathManager = BathManager;