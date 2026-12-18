/* =====================================
   ClassR Core System
   Version: 0.1.0
   ===================================== */

const ClassRCore = (() => {

    const VERSION = "0.1.0";

    function initialize() {

        return {
            name: "ClassR",
            version: VERSION,
            initialized: true,
            time: new Date().toISOString()
        };

    }

    function getVersion() {
        return VERSION;
    }

    function getSystemInfo() {

        return {
            name: "ClassR",
            version: VERSION,
            platform: "Web",
            accountSystem: "Bath",
            status: "Development"
        };

    }

    return {
        initialize,
        getVersion,
        getSystemInfo
    };

})();

window.ClassRCore = ClassRCore;
