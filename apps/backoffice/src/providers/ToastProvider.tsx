import type React from "react";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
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

/** 표시 시간: 오류·경고는 읽을 시간을 더 줌 + 긴 문구는 글자 수만큼 늘림 */
const durationOf = (text: string, type: ToastType) => {
  const base = type === "info" ? 2500 : 4000;
  return Math.min(base + Math.max(0, text.length - 20) * 40, 8000);
};

const LEAVE_MS = 220;
const MAX_VISIBLE = 4;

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
  padding: ${({ theme }) => theme.Component.Spacing[550]} ${({ theme }) => theme.Component.Spacing[400]};
  pointer-events: none;
`;

const enter = keyframes`
  from { opacity: 0; transform: translateY(-1rem) scale(0.96); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const leave = keyframes`
  from { opacity: 1; transform: translateY(0) scale(1); }
  to { opacity: 0; transform: translateY(-0.5rem) scale(0.98); }
`;

const fade = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const Animated = styled.div<{ $leaving: boolean }>`
  pointer-events: auto;
  cursor: pointer;
  white-space: pre-line;
  animation: ${enter} 320ms cubic-bezier(0.34, 1.4, 0.64, 1);

  ${({ $leaving }) =>
    $leaving &&
    css`
      animation: ${leave} ${LEAVE_MS}ms ease-in forwards;
    `}

  @media (prefers-reduced-motion: reduce) {
    animation: ${fade} 150ms ease ${({ $leaving }) => ($leaving ? "reverse forwards" : "")};
  }
`;

/**
 * Molecule / Inform/Toast 를 띄우는 Provider.
 * 사용: `const { showToast } = useToast(); showToast("저장되었습니다.", "info");`
 * - 마우스를 올리면 사라지지 않고, 클릭하면 바로 닫힙니다.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, isLeaving: true } : m)));
    setTimeout(() => {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }, LEAVE_MS);
  }, []);

  const schedule = useCallback(
    (id: number, ms: number) => {
      clearTimeout(timers.current.get(id));
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), ms),
      );
    },
    [dismiss],
  );

  const showToast = useCallback(
    (msg: string, type: ToastType = "info") => {
      const id = Date.now() + Math.random();
      setMessages((prev) => {
        // 같은 문구가 이미 떠 있으면 하나만 유지
        const rest = prev.filter((m) => m.isLeaving || m.text !== msg || m.type !== type);
        for (const m of prev) if (!rest.includes(m)) clearTimeout(timers.current.get(m.id));
        return [...rest, { id, text: msg, type, isLeaving: false }].slice(-MAX_VISIBLE);
      });
      schedule(id, durationOf(msg, type));
    },
    [schedule],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      <ToastArea aria-live="polite">
        {messages.map((m) => (
          <Animated
            key={m.id}
            $leaving={m.isLeaving}
            title="클릭해서 닫기"
            onClick={() => dismiss(m.id)}
            onMouseEnter={() => clearTimeout(timers.current.get(m.id))}
            onMouseLeave={() => !m.isLeaving && schedule(m.id, 1500)}
          >
            <UIToast
              icon={appearance[m.type].icon}
              tone={appearance[m.type].tone}
              role={m.type === "info" ? "status" : "alert"}
            >
              {m.text}
            </UIToast>
          </Animated>
        ))}
      </ToastArea>
      {children}
    </ToastContext.Provider>
  );
}
