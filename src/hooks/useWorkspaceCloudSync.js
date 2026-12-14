import { useEffect, useRef } from "react";
import { getAuthToken } from "../components/AuthGate";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  ""
);

export function useWorkspaceCloudSync({
  todos,
  setTodos,
  habits,
  setHabits,
  streak,
  setStreak,
  goals,
  setGoals,
  plannerBlocks,
  setPlannerBlocks,
}) {
  const isHydratedRef = useRef(false);
  const skipNextPushRef = useRef(false);
  const saveTimerRef = useRef(null);

  // 1. Load saved workspace state from MongoDB on mount / login
  useEffect(() => {
    const loadFromCloud = async () => {
      const token = getAuthToken();
      if (!token) {
        isHydratedRef.current = true;
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/workspace`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          isHydratedRef.current = true;
          return;
        }
        const data = await res.json();
        const ws = data?.workspace;
        if (ws) {
          skipNextPushRef.current = true;
          if (Array.isArray(ws.todos) && typeof setTodos === "function") {
            setTodos(ws.todos);
          }
          if (Array.isArray(ws.habits) && typeof setHabits === "function") {
            setHabits(ws.habits);
          }
          if (typeof ws.streak === "number" && typeof setStreak === "function") {
            setStreak(ws.streak);
          }
          if (Array.isArray(ws.goals) && typeof setGoals === "function") {
            setGoals(ws.goals);
          }
          if (
            Array.isArray(ws.plannerBlocks) &&
            typeof setPlannerBlocks === "function"
          ) {
            setPlannerBlocks(ws.plannerBlocks);
          }
        }
      } catch {
        // Offline fallback: keep localStorage state
      } finally {
        isHydratedRef.current = true;
      }
    };

    loadFromCloud();
    window.addEventListener("apex:auth-changed", loadFromCloud);
    return () => window.removeEventListener("apex:auth-changed", loadFromCloud);
  }, [setTodos, setHabits, setStreak, setGoals, setPlannerBlocks]);

  // 2. Debounced auto-save (600ms) to MongoDB whenever workspace state updates
  useEffect(() => {
    if (!isHydratedRef.current) return;
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    const token = getAuthToken();
    if (!token) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      fetch(`${API_BASE}/workspace`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          todos,
          habits,
          streak,
          goals,
          plannerBlocks,
        }),
      }).catch(() => {
        // Offline fallback
      });
    }, 600);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [todos, habits, streak, goals, plannerBlocks]);
}