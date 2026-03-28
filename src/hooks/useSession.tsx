import { createContext, useContext, useMemo, type ReactNode } from "react";

const SESSION_KEY = "loopers_session_id";

function getOrCreateSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

const SessionContext = createContext<string>("");

export function SessionProvider({ children }: { children: ReactNode }) {
  const sessionId = useMemo(() => getOrCreateSessionId(), []);
  return (
    <SessionContext.Provider value={sessionId}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession(): string {
  return useContext(SessionContext);
}
