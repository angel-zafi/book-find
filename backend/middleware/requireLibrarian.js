export function requireLibrarian(req, res, next) {
    // TEMP DEV MODE:
    // - Later replace with JWT / session auth
    const roleFromUser = req.user?.role;
    const roleFromHeader = req.headers["x-role"];

    const role = roleFromUser || roleFromHeader;

    if (role !== "librarian") {
        return res.status(403).json({ message: "Librarian access required" });
    }

    return next();
}
