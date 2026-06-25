import React, { createContext, useContext, useState, ReactNode } from "react";

interface KitState {
  pickedItems: Record<number, boolean>;
  validatedItems: Record<number, boolean>;
}

interface KitContextType {
  states: Record<number, KitState>;
  markPicked: (kitId: number, productId: number) => void;
  markValidated: (kitId: number, productId: number) => void;
  resetKit: (kitId: number) => void;
  getKitState: (kitId: number) => KitState;
}

const KitContext = createContext<KitContextType | undefined>(undefined);

export function KitProvider({ children }: { children: ReactNode }) {
  const [states, setStates] = useState<Record<number, KitState>>({});

  const getKitState = (kitId: number): KitState => {
    return states[kitId] || { pickedItems: {}, validatedItems: {} };
  };

  const markPicked = (kitId: number, productId: number) => {
    setStates((prev) => {
      const kitState = prev[kitId] || { pickedItems: {}, validatedItems: {} };
      return { ...prev, [kitId]: { ...kitState, pickedItems: { ...kitState.pickedItems, [productId]: true } } };
    });
  };

  const markValidated = (kitId: number, productId: number) => {
    setStates((prev) => {
      const kitState = prev[kitId] || { pickedItems: {}, validatedItems: {} };
      return { ...prev, [kitId]: { ...kitState, validatedItems: { ...kitState.validatedItems, [productId]: true } } };
    });
  };

  const resetKit = (kitId: number) => {
    setStates((prev) => {
      const next = { ...prev };
      delete next[kitId];
      return next;
    });
  };

  return (
    <KitContext.Provider value={{ states, markPicked, markValidated, resetKit, getKitState }}>
      {children}
    </KitContext.Provider>
  );
}

export function useKit() {
  const context = useContext(KitContext);
  if (context === undefined) {
    throw new Error("useKit must be used within a KitProvider");
  }
  return context;
}
