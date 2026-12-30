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
  const lastSavedSnapshotRef = useRef("");
  const saveTimerRef = useRef(null);

  const serializeState = (state) => {
    try {
      return JSON.stringify(state);
    } catch {
      return "";
    }
  };

  // 1. Load saved workspace state from MongoDB on mount / login
  useEffect(() => {
    let cancelled = false;

    const loadFromCloud = async () => {
      // Cancel any pending save from a previous session
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }

      isHydratedRef.current = false;

      const token = getAuthToken();
      if (!token) {
        lastSavedSnapshotRef.current = "";
        isHydratedRef.current = true;
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/workspace`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;
        if (!res.ok) {
          isHydratedRef.current = true;
          return;
        }

        const data = await res.json();
        if (cancelled) return;

        const ws = data?.workspace;
        if (ws) {
          const nextTodos = Array.isArray(ws.todos) ? ws.todos : todos;
          const nextHabits = Array.isArray(ws.habits) ? ws.habits : habits;
          const nextStreak = typeof ws.streak === "number" ? ws.streak : streak;
          const nextGoals = Array.isArray(ws.goals) ? ws.goals : goals;
          const nextPlanner = Array.isArray(ws.plannerBlocks)
            ? ws.plannerBlocks
            : plannerBlocks;

          // Record exact cloud snapshot so we don't immediately PUT it back
          lastSavedSnapshotRef.current = serializeState({
            todos: nextTodos,
            habits: nextHabits,
            streak: nextStreak,
            goals: nextGoals,
            plannerBlocks: nextPlanner,
          });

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
        if (!cancelled) {
          isHydratedRef.current = true;
        }
      }
    };

    loadFromCloud();
    window.addEventListener("apex:auth-changed", loadFromCloud);
    return () => {
      cancelled = true;
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      window.removeEventListener("apex:auth-changed", loadFromCloud);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setTodos, setHabits, setStreak, setGoals, setPlannerBlocks]);

  // 2. Debounced auto-save (600ms) only when state differs from last cloud snapshot
  useEffect(() => {
    if (!isHydratedRef.current) return;

    const token = getAuthToken();
    if (!token) return;

    const payload = { todos, habits, streak, goals, plannerBlocks };
    const snapshot = serializeState(payload);
    if (snapshot && snapshot === lastSavedSnapshotRef.current) {
      return;
    }

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      const currentToken = getAuthToken();
      if (!currentToken) return;

      fetch(`${API_BASE}/workspace`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentToken}`,
        },
        body: snapshot,
      })
        .then((res) => {
          if (res.ok) {
            lastSavedSnapshotRef.current = snapshot;
          }
        })
        .catch(() => {
          // Offline fallback
        });
    }, 600);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [todos, habits, streak, goals, plannerBlocks]);
}