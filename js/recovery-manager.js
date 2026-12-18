/* =====================================
   ClassR Recovery Manager
   Version: 0.1.0
   ===================================== */

const RecoveryManager = (() => {

    async function resetPassword(username, newPassword) {

        if (!username || !newPassword) {
            throw new Error("اطلاعات ناقص است.");
        }

        if (newPassword.length < 8) {
            throw new Error("رمز عبور باید حداقل ۸ کاراکتر باشد.");
        }

        const account = await BathManager.findAccount(username);

        if (!account) {
            throw new Error("حساب پیدا نشد.");
        }

        const newSalt = crypto.getRandomValues(
            new Uint8Array(16)
        );

        const salt = Array.from(newSalt)
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");

        const encoder = new TextEncoder();

        const key = await crypto.subtle.importKey(
            "raw",
            encoder.encode(newPassword),
            "PBKDF2",
            false,
            ["deriveBits"]
        );

        const hashBuffer = await crypto.subtle.deriveBits(
            {
                name: "PBKDF2",
                salt: newSalt,
                iterations: 310000,
                hash: "SHA-256"
            },
            key,
            256
        );

        const passwordHash = Array.from(
            new Uint8Array(hashBuffer)
        ).map(byte =>
            byte.toString(16).padStart(2, "0")
        ).join("");

        const db = await new Promise((resolve, reject) => {
            const request = indexedDB.open("ClassR_Database", 1);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });

        await new Promise((resolve, reject) => {

            const transaction = db.transaction(
                "accounts",
                "readwrite"
            );

            const store = transaction.objectStore("accounts");

            const request = store.get(account.id);

            request.onsuccess = () => {

                const latest = request.result;

                if (!latest) return;

                latest.passwordSalt = salt;
                latest.passwordHash = passwordHash;
                latest.updatedAt = new Date().toISOString();

                store.put(latest);

            };

            transaction.oncomplete = resolve;
            transaction.onerror = () => reject(transaction.error);

        });

        db.close();

        return true;
    }

    return {
        resetPassword
    };

})();

window.RecoveryManager = RecoveryManager;
