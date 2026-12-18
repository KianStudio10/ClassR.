/* =====================================
   ClassR Permission Manager
   Version: 0.1.0
   ===================================== */

const PermissionManager = (() => {

    const permissions = {

        student: [
            "join_class",
            "send_message",
            "raise_hand",
            "request_microphone",
            "request_camera"
        ],

        teacher: [
            "join_class",
            "send_message",
            "manage_students",
            "upload_files",
            "share_screen",
            "manage_chat",
            "manage_microphone",
            "manage_camera",
            "manage_class"
        ],

        manager: [
            "join_class",
            "send_message",
            "manage_students",
            "manage_teachers",
            "manage_chat",
            "manage_class",
            "remove_users"
        ],

        owner: ["*"]

    };

    function getPermissions(role) {

        return permissions[role] || [];

    }

    function can(role, permission) {

        const rolePermissions = getPermissions(role);

        return rolePermissions.includes("*") ||
            rolePermissions.includes(permission);

    }

    function getAllRoles() {

        return Object.keys(permissions);

    }

    return {
        getPermissions,
        can,
        getAllRoles
    };

})();

window.PermissionManager = PermissionManager;
