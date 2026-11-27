import type React from "react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import styled, { css, keyframes } from "styled-components";
import type { IconName } from "../components/ui/atoms/Icon.tsx";
import { type ToastTone, UIToast } from "../components/ui/molecules/Toast.tsx";

type ToastType = "info" | "warning" | "danger";

interface ToastContextType {
  showToast: (msg: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

interface ToastItem {
  id: number;
  text: string;
  type: ToastType;
  isLeaving: boolean;
}

const appearance: Record<ToastType, { icon: IconName; tone: ToastTone }> = {
  info: { icon: "info", tone: "Accent" },
  warning: { icon: "report", tone: "Warning" },
  danger: { icon: "report", tone: "Negative" },
};

const ToastArea = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: ${({ theme }) => theme.Component.Spacing[400]};
  pointer-events: none;
`;

const slideDown = keyframes`
  from { opacity: 0; transform: translateY(-20%); }
  to { opacity: 1; transform: translateY(0); }
`;

const slideUpFadeOut = keyframes`
  from { opacity: 1; transform: translateY(0); }
  to { opacity: 0; transform: translateY(-20%); }
`;

const Animated = styled.div<{ $leaving: boolean }>`
  animation: ${slideDown} 0.3s ease;
  white-space: pre-line;

  ${({ $leaving }) =>
    $leaving &&
    css`
      animation: ${slideUpFadeOut} 0.3s ease forwards;
    `}
`;

/**
 * Molecule / Inform/Toast 를 띄우는 Provider.
 * 사용: `const { showToast } = useToast(); showToast("저장되었습니다.", "info");`
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ToastItem[]>([]);

  const showToast = useCallback((msg: string, type: ToastType = "info") => {
    const id = Date.now() + Math.random();
    setMessages((prev) => [...prev, { id, text: msg, type, isLeaving: false }]);

    setTimeout(() => {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isLeaving: true } : m)));
      setTimeout(() => {
        setMessages((prev) => prev.filter((m) => m.id !== id));
      }, 300);
    }, 2000);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      <ToastArea aria-live="polite">
        {messages.map((m) => (
          <Animated key={m.id} $leaving={m.isLeaving}>
            <UIToast icon={appearance[m.type].icon} tone={appearance[m.type].tone}>
              {m.text}
            </UIToast>
          </Animated>
        ))}
      </ToastArea>
      {children}
    </ToastContext.Provider>
  );
}
