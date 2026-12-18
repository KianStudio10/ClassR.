/* =====================================
   ClassR File Manager
   Version: 0.1.0
   ===================================== */

const FileManager = (() => {
    const DB_NAME = "ClassR_Files";
    const DB_VERSION = 1;
    const STORE_NAME = "files";
    const MAX_FILE_SIZE = 20 * 1024 * 1024;

    const BLOCKED_EXTENSIONS = [
        "exe", "bat", "cmd", "ps1", "msi",
        "jar", "scr", "com", "vbs", "sh"
    ];

    function openDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = () => {
                const db = request.result;

                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    const store = db.createObjectStore(STORE_NAME, {
                        keyPath: "id"
                    });

                    store.createIndex("classId", "classId", {
                        unique: false
                    });

                    store.createIndex("uploaderId", "uploaderId", {
                        unique: false
                    });
                }
            };

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    function getCurrentUser() {
        if (!window.SessionManager) {
            throw new Error("SessionManager is unavailable.");
        }

        const user = SessionManager.currentUser();

        if (!user) {
            throw new Error("ابتدا وارد حساب کاربری شوید.");
        }

        return user;
    }

    async function uploadFile(file, classId) {
        if (!(file instanceof File)) {
            throw new Error("فایل معتبر نیست.");
        }

        if (!classId) {
            throw new Error("شناسه کلاس مشخص نشده است.");
        }

        if (file.size > MAX_FILE_SIZE) {
            throw new Error("حداکثر حجم فایل ۲۰ مگابایت است.");
        }

        const extension = file.name.split(".").pop().toLowerCase();

        if (BLOCKED_EXTENSIONS.includes(extension)) {
            throw new Error("این نوع فایل مجاز نیست.");
        }

        const user = getCurrentUser();
        const classroom = ClassManager.getClass(classId);

        if (!classroom || classroom.status !== "active") {
            throw new Error("کلاس در دسترس نیست.");
        }

        const record = {
            id: crypto.randomUUID(),
            classId,
            uploaderId: user.id,
            uploaderUsername: user.username,
            name: file.name,
            type: file.type || "application/octet-stream",
            size: file.size,
            uploadedAt: new Date().toISOString(),
            data: file
        };

        const db = await openDB();

        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readwrite");

            tx.objectStore(STORE_NAME).add(record);

            tx.oncomplete = () => {
                db.close();
                resolve({
                    id: record.id,
                    name: record.name,
                    size: record.size
                });
            };

            tx.onerror = () => {
                db.close();
                reject(tx.error);
            };
        });
    }

    async function getClassFiles(classId) {
        const user = getCurrentUser();
        const classroom = ClassManager.getClass(classId);

        if (!classroom) {
            throw new Error("کلاس پیدا نشد.");
        }

        const db = await openDB();

        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readonly");
            const request = tx.objectStore(STORE_NAME)
                .index("classId")
                .getAll(classId);

            request.onsuccess = () => {
                db.close();

                resolve(request.result.map(file => ({
                    id: file.id,
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    uploaderId: file.uploaderId,
                    uploaderUsername: file.uploaderUsername,
                    uploadedAt: file.uploadedAt
                })));
            };

            request.onerror = () => {
                db.close();
                reject(request.error);
            };
        });
    }

    async function downloadFile(fileId) {
        const user = getCurrentUser();
        const db = await openDB();

        const file = await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readonly");
            const request = tx.objectStore(STORE_NAME).get(fileId);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });

        db.close();

        if (!file) {
            throw new Error("فایل پیدا نشد.");
        }

        const classroom = ClassManager.getClass(file.classId);

        if (!classroom) {
            throw new Error("به این کلاس دسترسی ندارید.");
        }

        const url = URL.createObjectURL(file.data);
        const link = document.createElement("a");

        link.href = url;
        link.download = file.name;
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        return true;
    }

    async function deleteFile(fileId) {
        const user = getCurrentUser();
        const db = await openDB();

        const file = await new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readonly");
            const request = tx.objectStore(STORE_NAME).get(fileId);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });

        if (!file) {
            db.close();
            throw new Error("فایل پیدا نشد.");
        }

        const classroom = ClassManager.getClass(file.classId);

        if (!classroom) {
            db.close();
            throw new Error("به این کلاس دسترسی ندارید.");
        }

        if (
            file.uploaderId !== user.id &&
            classroom.ownerId !== user.id
        ) {
            db.close();
            throw new Error("اجازه حذف این فایل را ندارید.");
        }

        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readwrite");

            tx.objectStore(STORE_NAME).delete(fileId);

            tx.oncomplete = () => {
                db.close();
                resolve(true);
            };

            tx.onerror = () => {
                db.close();
                reject(tx.error);
            };
        });
    }

    return {
        uploadFile,
        getClassFiles,
        downloadFile,
        deleteFile
    };
})();
