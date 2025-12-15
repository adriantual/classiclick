export type User = {
  id: string;
  nombre: string;
  email: string;
  avatar: string;
  role: "user" | "admin";
};

const USER_KEY = "clasify:user";
const ADMIN_KEY = "clasify:admin";

export function getCurrentUser(): User {
  if (typeof window === "undefined")
    return {
      id: "me",
      nombre: "Usuario",
      email: "user@example.com",
      avatar: "https://i.pravatar.cc/150?img=12",
      role: "user",
    };
  const raw = localStorage.getItem(USER_KEY);
  if (!raw)
    return {
      id: "me",
      nombre: "Usuario",
      email: "user@example.com",
      avatar: "https://i.pravatar.cc/150?img=12",
      role: "user",
    };
  try {
    return JSON.parse(raw) as User;
  } catch {
    return {
      id: "me",
      nombre: "Usuario",
      email: "user@example.com",
      avatar: "https://i.pravatar.cc/150?img=12",
      role: "user",
    };
  }
}

export function setCurrentUser(u: User) {
  localStorage.setItem(USER_KEY, JSON.stringify(u));
}

export function getAdminUser(): User {
  if (typeof window === "undefined")
    return {
      id: "admin",
      nombre: "Admin",
      email: "admin@example.com",
      avatar: "https://i.pravatar.cc/150?img=3",
      role: "admin",
    };
  const raw = localStorage.getItem(ADMIN_KEY);
  if (!raw)
    return {
      id: "admin",
      nombre: "Admin",
      email: "admin@example.com",
      avatar: "https://i.pravatar.cc/150?img=3",
      role: "admin",
    };
  try {
    return JSON.parse(raw) as User;
  } catch {
    return {
      id: "admin",
      nombre: "Admin",
      email: "admin@example.com",
      avatar: "https://i.pravatar.cc/150?img=3",
      role: "admin",
    };
  }
}

export function setAdminUser(u: User) {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(u));
}

export function logoutUser() {
  try {
    localStorage.removeItem("clasify:user");
  } catch {}
}
