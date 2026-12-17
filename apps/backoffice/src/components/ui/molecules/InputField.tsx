import { type ReactNode, useId } from "react";
import styled from "styled-components";
import { typo } from "../../../styles/mixins.ts";
import {
  UIInput,
  type UIInputProps,
  UISelect,
  type UISelectProps,
  UITextArea,
  type UITextAreaProps,
} from "../atoms/Input.tsx";

const Root = styled.div`
  width: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const Title = styled.label`
  display: block;
  padding: 0 0.25rem 0.5rem;
  color: ${({ theme }) => theme.Colors.Content.Standard.Secondary};
  ${typo("Callout", "regular")}
`;

const Row = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  align-items: stretch;
`;

const Sub = styled.p<{ $error: boolean }>`
  margin: 0;
  padding: 0.5rem 0.25rem 0;
  color: ${({ theme, $error }) =>
    $error ? theme.Colors.Core.Status.Negative : theme.Colors.Content.Standard.Quaternary};
  ${typo("Footnote", "weak")}
`;

export interface UIFieldProps {
  /** Figma `Title` */
  title?: ReactNode;
  /** Figma `Sub Label` */
  subLabel?: ReactNode;
  /** 오류 메시지. 지정하면 subLabel 대신 빨간색으로 표시합니다. */
  errorMessage?: ReactNode;
  /** 내부 입력 요소의 id (label 연결용) */
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Molecule / Input/InputField 의 레이아웃 (Title + 입력 + Sub Label)
 * @figma-node 3339:1472
 *
 * `Type=Double` 은 children 에 입력 두 개를 넣으면 됩니다.
 */
export function UIField({
  title,
  subLabel,
  errorMessage,
  htmlFor,
  children,
  className,
}: UIFieldProps) {
  const sub = errorMessage ?? subLabel;
  return (
    <Root className={className}>
      {title ? <Title htmlFor={htmlFor}>{title}</Title> : null}
      <Row>{children}</Row>
      {sub ? <Sub $error={Boolean(errorMessage)}>{sub}</Sub> : null}
    </Root>
  );
}

type FieldText = Pick<UIFieldProps, "title" | "subLabel" | "errorMessage">;

/** InputField (Single) */
export function UIInputField({
  title,
  subLabel,
  errorMessage,
  id,
  ...props
}: FieldText & UIInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <UIField title={title} subLabel={subLabel} errorMessage={errorMessage} htmlFor={inputId}>
      <UIInput id={inputId} error={Boolean(errorMessage) || props.error} {...props} />
    </UIField>
  );
}

/** InputField + select (코드 확장) */
export function UISelectField({
  title,
  subLabel,
  errorMessage,
  id,
  ...props
}: FieldText & UISelectProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <UIField title={title} subLabel={subLabel} errorMessage={errorMessage} htmlFor={inputId}>
      <UISelect id={inputId} error={Boolean(errorMessage) || props.error} {...props} />
    </UIField>
  );
}

/** InputField + textarea (코드 확장) */
export function UITextAreaField({
  title,
  subLabel,
  errorMessage,
  id,
  ...props
}: FieldText & UITextAreaProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <UIField title={title} subLabel={subLabel} errorMessage={errorMessage} htmlFor={inputId}>
      <UITextArea id={inputId} error={Boolean(errorMessage) || props.error} {...props} />
    </UIField>
  );
}
