"use client";

import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import type { TryOnState, GarmentType } from "@/types";

// ── Actions ───────────────────────────────────────────

type Action =
  | { type: "SET_PERSON_UPLOADING"; uploading: boolean }
  | { type: "SET_PERSON_URL"; url: string }
  | { type: "SET_GARMENT_UPLOADING"; uploading: boolean }
  | { type: "SET_GARMENT_URL"; url: string }
  | { type: "SET_GARMENT_TYPE"; garmentType: GarmentType }
  | { type: "GENERATION_START" }
  | { type: "GENERATION_SUBMITTING" }
  | { type: "TASK_SUBMITTED"; taskId: string }
  | { type: "POLL_TICK" }
  | { type: "GENERATION_SUCCESS"; imageUrl: string }
  | { type: "GENERATION_FAILED"; error: string }
  | { type: "RESET_GARMENT" }
  | { type: "RESET_ALL" };

// ── Initial state ─────────────────────────────────────

const initialState: TryOnState = {
  personImage: { url: null, uploading: false },
  garment: { url: null, type: "top", uploading: false },
  generation: {
    status: "idle",
    taskId: null,
    resultImageUrl: null,
    error: null,
    pollCount: 0,
  },
};

// ── Reducer ───────────────────────────────────────────

function reducer(state: TryOnState, action: Action): TryOnState {
  switch (action.type) {
    case "SET_PERSON_UPLOADING":
      return {
        ...state,
        personImage: { ...state.personImage, uploading: action.uploading },
      };
    case "SET_PERSON_URL":
      return {
        ...state,
        personImage: { url: action.url, uploading: false },
      };
    case "SET_GARMENT_UPLOADING":
      return {
        ...state,
        garment: { ...state.garment, uploading: action.uploading },
      };
    case "SET_GARMENT_URL":
      return {
        ...state,
        garment: { ...state.garment, url: action.url, uploading: false },
      };
    case "SET_GARMENT_TYPE":
      return {
        ...state,
        garment: { ...state.garment, type: action.garmentType },
      };
    case "GENERATION_START":
      return {
        ...state,
        generation: {
          status: "uploading",
          taskId: null,
          resultImageUrl: null,
          error: null,
          pollCount: 0,
        },
      };
    case "GENERATION_SUBMITTING":
      return {
        ...state,
        generation: { ...state.generation, status: "submitting" },
      };
    case "TASK_SUBMITTED":
      return {
        ...state,
        generation: {
          ...state.generation,
          status: "polling",
          taskId: action.taskId,
        },
      };
    case "POLL_TICK":
      return {
        ...state,
        generation: {
          ...state.generation,
          pollCount: state.generation.pollCount + 1,
        },
      };
    case "GENERATION_SUCCESS":
      return {
        ...state,
        generation: {
          ...state.generation,
          status: "succeeded",
          resultImageUrl: action.imageUrl,
        },
      };
    case "GENERATION_FAILED":
      return {
        ...state,
        generation: {
          ...state.generation,
          status: "failed",
          error: action.error,
        },
      };
    case "RESET_GARMENT":
      return {
        ...state,
        garment: { url: null, type: "top", uploading: false },
        generation: initialState.generation,
      };
    case "RESET_ALL":
      return initialState;
    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────

interface TryOnContextValue {
  state: TryOnState;
  dispatch: Dispatch<Action>;
}

const TryOnContext = createContext<TryOnContextValue | null>(null);

export function TryOnProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <TryOnContext.Provider value={{ state, dispatch }}>
      {children}
    </TryOnContext.Provider>
  );
}

export function useTryOnContext() {
  const ctx = useContext(TryOnContext);
  if (!ctx) throw new Error("useTryOnContext must be used within TryOnProvider");
  return ctx;
}
