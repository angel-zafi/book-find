export function requireLibrarian(req, res, next) {
    const roleFromUser = req.user?.role;
    const roleFromHeader = req.headers["x-role"];

    const role = String(roleFromUser || roleFromHeader || "")
        .trim()
        .toLowerCase();

    if (role !== "librarian") {
        return res.status(403).json({ message: "Librarian access required" });
    }

    return next();
}