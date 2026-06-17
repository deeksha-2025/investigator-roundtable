import { create } from "zustand";

type User = {
  id: string;
  email: string;
};

type AuthStore = {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
};

function getStoredToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return localStorage.getItem("token");
  } catch (error) {
    console.error("Failed to read token from localStorage:", error);

    return null;
  }
}

function getStoredUser(): User | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      return null;
    }

    const parsedUser: unknown = JSON.parse(storedUser);

    if (
      typeof parsedUser !== "object" ||
      parsedUser === null ||
      !("id" in parsedUser) ||
      !("email" in parsedUser) ||
      typeof parsedUser.id !== "string" ||
      typeof parsedUser.email !== "string"
    ) {
      localStorage.removeItem("user");
      return null;
    }

    return {
      id: parsedUser.id,
      email: parsedUser.email,
    };
  } catch (error) {
    console.error("Failed to read user from localStorage:", error);

    try {
      localStorage.removeItem("user");
    } catch {
      // Ignore storage cleanup errors.
    }

    return null;
  }
}

export const useAuthStore = create<AuthStore>((set) => ({
  token: getStoredToken(),
  user: getStoredUser(),

  setAuth: (token, user) => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("token", token);

        localStorage.setItem("user", JSON.stringify(user));
      } catch (error) {
        console.error("Failed to save auth to localStorage:", error);
      }
    }

    set({
      token,
      user,
    });
  },

  logout: () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } catch (error) {
        console.error("Failed to remove auth from localStorage:", error);
      }
    }

    set({
      token: null,
      user: null,
    });
  },
}));
