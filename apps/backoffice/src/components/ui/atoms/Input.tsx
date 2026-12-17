import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import styled, { css } from "styled-components";
import { typo } from "../../../styles/mixins.ts";
import { type IconName, UIIcon } from "./Icon.tsx";

/**
 * Atom / Input 의 컨테이너.
 * Figma `Type` = Default · Focus(포커스 시 자동) · Error(`error` prop)
 *
 * 테두리 두께가 1px → 2px로 바뀔 때 레이아웃이 흔들리지 않도록
 * 1px border + inset box-shadow 1px 조합으로 2px을 표현합니다.
 */
export const InputFrame = styled.div<{
  $error?: boolean;
  $disabled?: boolean;
  $multiline?: boolean;
}>`
  position: relative;
  width: 100%;
  min-height: 3rem;
  display: flex;
  align-items: ${({ $multiline }) => ($multiline ? "flex-start" : "center")};
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  padding: 0.6875rem 0.9375rem;
  border-radius: ${({ theme }) => theme.Component.Radius[400]};
  border: 1px solid ${({ theme }) => theme.Colors.Line.Outline};
  background-color: ${({ theme }) => theme.Colors.Components.Fill.Standard.Primary};
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  transition: border-color 120ms ease, box-shadow 120ms ease;

  &:focus-within {
    border-color: ${({ theme }) => theme.Colors.Core.Brand.Primary};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.Colors.Core.Brand.Primary};
  }

  ${({ theme, $error }) =>
    $error &&
    css`
      &,
      &:focus-within {
        border-color: ${theme.Colors.Core.Status.Negative};
        box-shadow: inset 0 0 0 1px ${theme.Colors.Core.Status.Negative};
        background-color: ${theme.Colors.Core.Status.Translucent.Negative};
      }
    `}

  ${({ $disabled }) =>
    $disabled &&
    css`
      opacity: 0.3;
      cursor: not-allowed;
    `}

  > svg {
    color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  }
`;

const fieldReset = css`
  flex: 1 1 auto;
  min-width: 0;
  width: 100%;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  ${typo("Body", "regular")}

  &::placeholder {
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
    font-weight: ${({ theme }) => theme.Font.Body.weight.weak};
  }

  &:disabled {
    cursor: not-allowed;
  }
`;

const NativeInput = styled.input`
  ${fieldReset}

  &[type="number"]::-webkit-inner-spin-button,
  &[type="number"]::-webkit-outer-spin-button {
    opacity: 1;
  }

  /* type="search" 의 브라우저 기본 지우기(×) 버튼 숨김. 지우기는 onClear 버튼으로 통일 */
  &[type="search"]::-webkit-search-cancel-button,
  &[type="search"]::-webkit-search-decoration {
    -webkit-appearance: none;
    appearance: none;
    display: none;
  }

  &::-ms-clear {
    display: none;
  }
`;

const NativeSelect = styled.select`
  ${fieldReset}
  appearance: none;
  cursor: pointer;
  padding-right: 2rem;
  margin-right: -2rem;
`;

const NativeTextarea = styled.textarea`
  ${fieldReset}
  min-height: 4.5rem;
  resize: vertical;
`;

const ClearButton = styled.button`
  display: inline-flex;
  flex-shrink: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  color: ${({ theme }) => theme.Colors.Content.Standard.Quaternary};

  &:hover {
    color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
  }
`;

const Chevron = styled.span`
  display: inline-flex;
  pointer-events: none;
  color: ${({ theme }) => theme.Colors.Content.Standard.Tertiary};
`;

export interface UIInputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
  /** Figma `Leading Area` */
  leadingIcon?: IconName;
  /** Figma `Trailing Area`. 아이콘 대신 임의 노드를 둘 때 사용 */
  trailingArea?: ReactNode;
  /** 값이 있을 때 지우기(×) 버튼을 표시합니다. (Figma `Trailing Area` 기본 아이콘) */
  onClear?: () => void;
  /** Figma `Type=Error` */
  error?: boolean;
  className?: string;
}

/**
 * Atom / Input
 * @figma-node 534:2986
 */
export function UIInput({
  leadingIcon,
  trailingArea,
  onClear,
  error = false,
  className,
  style,
  ...props
}: UIInputProps) {
  const hasValue = props.value !== undefined && props.value !== null && `${props.value}` !== "";
  return (
    <InputFrame $error={error} $disabled={props.disabled} className={className} style={style}>
      {leadingIcon ? <UIIcon name={leadingIcon} /> : null}
      <NativeInput aria-invalid={error || undefined} {...props} />
      {onClear && hasValue && !props.disabled ? (
        <ClearButton type="button" aria-label="입력 지우기" onClick={onClear}>
          <UIIcon name="close" />
        </ClearButton>
      ) : null}
      {trailingArea}
    </InputFrame>
  );
}

export interface UISelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface UISelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  ref?: Ref<HTMLSelectElement>;
  options?: UISelectOption[];
  /** 선택 전 안내 문구 (value="" 옵션으로 렌더링) */
  placeholder?: string;
  leadingIcon?: IconName;
  error?: boolean;
}

/**
 * Atom / Input 스타일을 따르는 네이티브 select (Figma에 별도 컴포넌트 없음 · 코드 확장)
 */
export function UISelect({
  options,
  placeholder,
  leadingIcon,
  error = false,
  className,
  style,
  children,
  ...props
}: UISelectProps) {
  return (
    <InputFrame $error={error} $disabled={props.disabled} className={className} style={style}>
      {leadingIcon ? <UIIcon name={leadingIcon} /> : null}
      <NativeSelect aria-invalid={error || undefined} {...props}>
        {placeholder !== undefined ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options?.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
        {children}
      </NativeSelect>
      <Chevron>
        <UIIcon name="keyboard_arrow_down" />
      </Chevron>
    </InputFrame>
  );
}

export interface UITextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
  error?: boolean;
}

/**
 * Atom / Input 스타일을 따르는 여러 줄 입력 (코드 확장)
 */
export function UITextArea({ error = false, className, style, ...props }: UITextAreaProps) {
  return (
    <InputFrame
      $error={error}
      $disabled={props.disabled}
      $multiline
      className={className}
      style={style}
    >
      <NativeTextarea aria-invalid={error || undefined} {...props} />
    </InputFrame>
  );
}
