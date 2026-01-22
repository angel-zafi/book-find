export async function trackEvent(type, payload, user) {
    try {
        const body = {
            type,
            payload,
            ts: Date.now(),
            user_id: user?.user_id || null,
            session_id: user ? null : localStorage.getItem("session_id"),
        };

        await fetch("http://localhost:5050/events", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
    } catch {
        // fail silently (never block UX)
    }
}
