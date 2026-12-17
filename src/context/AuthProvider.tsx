import { useEffect, useReducer } from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch, TOKEN_KEY } from "../api/client";
import type { User } from "../types";
import { AuthContext } from "./AuthContext";
import type { AuthAction, AuthState } from "./AuthContext";

function reducer(_state: AuthState, action: AuthAction): AuthState {
  return action.type === "login" ? { status: "authed", user: action.user } : { status: "anon" };
}
function initAuth(): AuthState {
  return localStorage.getItem(TOKEN_KEY) ? { status: "loading" } : { status: "anon" };
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initAuth);
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    const controller = new AbortController();
    apiFetch("/auth/me", { signal: controller.signal })
      .then((res) => res.json())
      .then((user: User) => dispatch({ type: "login", user }))
      .catch((error: Error) => {
        if (error.name === "AbortError") return;
        localStorage.removeItem(TOKEN_KEY);
        dispatch({ type: "logout" });
      });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    function onLogout() {
      localStorage.removeItem(TOKEN_KEY);
      queryClient.clear();
      dispatch({ type: "logout" });
    }
    window.addEventListener("chirpy:logout", onLogout);
    return () => window.removeEventListener("chirpy:logout", onLogout);
  }, [queryClient]);
  async function authenticate(path: string, body: object) {
    const response = await apiFetch(path, { method: "POST", body: JSON.stringify(body) });
    const { token, user } = (await response.json()) as { token: string; user: User };
    localStorage.setItem(TOKEN_KEY, token);
    queryClient.clear();
    dispatch({ type: "login", user });
  }
  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    queryClient.clear();
    dispatch({ type: "logout" });
  }
  return <AuthContext.Provider value={{ status: state.status, user: state.status === "authed" ? state.user : null, login: (username, password) => authenticate("/auth/login", { username, password }), register: (username, password, displayName) => authenticate("/auth/register", { username, password, displayName }), logout }}>{children}</AuthContext.Provider>;
}
