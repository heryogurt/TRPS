export function isLoggedIn() {
    return !!localStorage.getItem("user");
}

export function getCurrentUser(): any | null {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}