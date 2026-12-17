import { type ReactNode, useState } from "react";
import styled from "styled-components";
import {
  Text,
  UIActionButton,
  UIAvatar,
  UIBadge,
  UIButton,
  UIButtonGroup,
  UIChip,
  UIChipGroup,
  UIControl,
  UIDivider,
  UIHeader,
  UIIcon,
  UIIconButton,
  UIInput,
  UIInputField,
  UIItemList,
  UINavigationBar,
  UIOptionPicker,
  UISectionHeader,
  UISegmentedControl,
  UISelectField,
  UITextAreaField,
  UITextButton,
  UIToast,
  UIValueList,
} from "../../components/ui";
import type { IconName } from "../../components/ui/atoms/Icon.tsx";
import { iconPaths } from "../../components/ui/atoms/icons.ts";
import { mobile } from "../../styles/media.ts";

const Wrapper = styled.div`
  width: 100%;
  height: 100%;
  overflow: auto;
  padding: ${({ theme }) => theme.Component.Spacing[600]};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[550]};

  ${mobile} {
    padding: ${({ theme }) => theme.Component.Spacing[300]};
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(22.5rem, 1fr));
  gap: ${({ theme }) => theme.Component.Spacing[550]};
`;

const Card = styled.section`
  background: ${({ theme }) => theme.Colors.Background.Standard.Primary};
  border-radius: ${({ theme }) => theme.Component.Radius[600]};
  padding: ${({ theme }) => theme.Component.Spacing[500]};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.Component.Spacing[400]};
  min-width: 0;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.Component.Spacing[200]};
  align-items: center;
`;

const IconCell = styled.div`
  width: 4.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  color: ${({ theme }) => theme.Colors.Content.Standard.Primary};
  font-size: 0.5625rem;
  text-align: center;
  word-break: break-all;
`;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <UISectionHeader size="Small" title={title} />
      {children}
    </Card>
  );
}

export default function UiKitPage() {
  const [seg, setSeg] = useState("a");
  const [opt, setOpt] = useState<string | null>("1");
  const [toggle, setToggle] = useState(true);
  const [check, setCheck] = useState(true);
  const [text, setText] = useState("디미고인");

  return (
    <Wrapper>
      <UIHeader
        subTitle="DEV ONLY · /uikit"
        title="Factory 94 UI Kit"
        content="Figma Foundation · Atom · Molecule 을 코드로 옮긴 컴포넌트 목록입니다."
      />

      <Grid>
        <Section title="Foundation / Color">
          <ColorRow />
        </Section>

        <Section title="Foundation / Typography">
          {(
            [
              ["title", "Title"],
              ["headline", "Headline"],
              ["body", "Body"],
              ["callout", "Callout"],
              ["footnote", "Footnote"],
              ["caption", "Caption"],
              ["paragraphSmall", "Paragraph Small"],
            ] as const
          ).map(([v, label]) => (
            <Row key={v}>
              <Text variant={v} weight="weak">
                {label}
              </Text>
              <Text variant={v} weight="regular">
                Regular
              </Text>
              <Text variant={v} weight="strong">
                Strong
              </Text>
            </Row>
          ))}
        </Section>

        <Section title="Atom / Button">
          {(["Large", "Medium", "Small"] as const).map((size) => (
            <Row key={size}>
              {(["Grayscale", "Accent", "Negative"] as const).flatMap((tone) =>
                (["Primary", "Secondary"] as const).map((variant) => (
                  <UIButton key={tone + variant} size={size} tone={tone} variant={variant}>
                    버튼
                  </UIButton>
                )),
              )}
            </Row>
          ))}
          <Row>
            <UIButton leadingIcon="add">아이콘</UIButton>
            <UIButton disabled>비활성</UIButton>
          </Row>
        </Section>

        <Section title="Atom / TextButton · IconButton">
          <Row>
            <UITextButton size="Large">텍스트</UITextButton>
            <UITextButton tone="Accent" trailingIcon="arrow_forward_ios">
              더보기
            </UITextButton>
            <UITextButton size="Small" tone="Negative" leadingIcon="delete">
              삭제
            </UITextButton>
          </Row>
          <Row>
            {(["Outline", "Grayscale", "Accent", "Solid", "Badged"] as const).map((tone) => (
              <UIIconButton
                key={tone}
                icon="settings"
                tone={tone}
                badge={tone === "Badged"}
                aria-label={tone}
              />
            ))}
            <UIIconButton icon="notifications" tone="BadgedText" badge={3} aria-label="알림" />
            <UIIconButton icon="close" size="Medium" aria-label="닫기" />
          </Row>
        </Section>

        <Section title="Atom / Badge · Chip">
          <Row>
            {(["Grayscale", "Accent", "Negative", "Solid"] as const).map((tone) => (
              <UIBadge key={tone} tone={tone}>
                {tone}
              </UIBadge>
            ))}
          </Row>
          <Row>
            <UIBadge size="Small">Small</UIBadge>
            <UIBadge shape="Circular" tone="Accent" />
            <UIBadge shape="CircularText" tone="Negative">
              9
            </UIBadge>
          </Row>
          <Row>
            {(["Outlined", "Grayscale", "Accent", "Solid"] as const).flatMap((tone) =>
              [true, false].map((selected) => (
                <UIChip
                  key={tone + String(selected)}
                  tone={tone}
                  selected={selected}
                  trailingIcon={selected ? "close" : undefined}
                >
                  {tone}
                </UIChip>
              )),
            )}
          </Row>
        </Section>

        <Section title="Code 확장 / ChipGroup">
          <UIChipGroup
            value={seg}
            onChange={setSeg}
            items={[
              { label: "1학년 (12건)", value: "a" },
              { label: "2학년 (8건)", value: "b" },
              { label: "모두 (20건)", value: "c" },
            ]}
          />
        </Section>

        <Section title="Atom / Control · Avatar">
          <Row>
            {(["Heart", "Star", "Check", "CheckFill", "Radio"] as const).map((kind) => (
              <UIControl
                key={kind}
                kind={kind}
                checked={check}
                onChange={setCheck}
                aria-label={kind}
              />
            ))}
            <UIControl kind="Toggle" checked={toggle} onChange={setToggle} aria-label="토글" />
            <UIControl kind="Toggle" checked={false} disabled aria-label="토글 비활성" />
          </Row>
          <Row>
            <UIAvatar size="Small" />
            <UIAvatar size="Medium" />
            <UIAvatar size="Large" />
            <UIAvatar kind="Classroom" size="Medium" />
          </Row>
        </Section>

        <Section title="Atom / Input · Molecule / InputField">
          <UIInput
            leadingIcon="search"
            placeholder="플레이스홀더"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onClear={() => setText("")}
          />
          <UIInput placeholder="에러" error />
          <UIInputField title="타이틀" subLabel="서브 레이블" placeholder="플레이스홀더" />
          <UIInputField title="오류" errorMessage="필수 항목입니다." placeholder="플레이스홀더" />
          <UISelectField
            title="선택"
            defaultValue="1"
            options={[
              { label: "1학년", value: "1" },
              { label: "2학년", value: "2" },
            ]}
          />
          <UITextAreaField title="비고" placeholder="추가 설명" />
        </Section>

        <Section title="Molecule / SegmentedControl · OptionPicker">
          <UISegmentedControl
            items={[
              { label: "레이블", value: "a" },
              { label: "레이블", value: "b" },
              { label: "레이블", value: "c" },
            ]}
            value={seg}
            onChange={setSeg}
          />
          <UIOptionPicker
            items={[
              { label: "1학년", value: "1", subLabel: "120명" },
              { label: "2학년", value: "2", subLabel: "118명" },
              { label: "3학년", value: "3", subLabel: "121명" },
            ]}
            value={opt}
            onChange={setOpt}
          />
        </Section>

        <Section title="Molecule / Header · SectionHeader · NavigationBar">
          <UIHeader
            size="Small"
            subTitle="서브 타이틀"
            title="타이틀"
            content="내용"
            titleAs="h3"
          />
          <UIDivider />
          <UISectionHeader size="Large" title="타이틀" value="서브 타이틀" titleAs="h3" />
          <UISectionHeader
            size="Medium"
            title="타이틀"
            titleAs="h3"
            trailing={<UITextButton tone="Accent">더보기</UITextButton>}
          />
          <UISectionHeader
            size="Small"
            leftIcon="info"
            title="타이틀"
            value="서브 타이틀"
            titleAs="h3"
          />
          <UINavigationBar
            type="Page"
            title="타이틀"
            onBack={() => undefined}
            actions={<UIIconButton icon="more" tone="Badged" aria-label="더보기" />}
          />
        </Section>

        <Section title="Molecule / ValueList · ItemList">
          <UIValueList subTitle="서브" title="타이틀" content="내용" />
          <UIValueList tone="Active" subTitle="서브" title="타이틀" content="내용" />
          <UIValueList tone="Disabled" subTitle="서브" title="타이틀" content="내용" />
          <UIValueList direction="Vertical" subTitle="서브 타이틀" title="타이틀" content="내용" />
          <UIItemList
            subTitle="서브 타이틀"
            title="타이틀"
            content="내용"
            leading={<UIAvatar size="Small" />}
            trailing={<UIIcon name="arrow_forward_ios" size={20} />}
            onClick={() => undefined}
          />
        </Section>

        <Section title="Molecule / ButtonGroup · ActionButton · Toast">
          <UIButtonGroup subLabel="서브 레이블">
            <UIButton tone="Grayscale" variant="Secondary">
              레이블
            </UIButton>
            <UIButton tone="Grayscale" variant="Secondary">
              레이블
            </UIButton>
          </UIButtonGroup>
          <UIActionButton
            primary={{ label: "레이블" }}
            secondary={{ label: "레이블" }}
            subLabel="서브 레이블"
          />
          <UIToast icon="check">레이블</UIToast>
          <UIToast icon="report" tone="Negative">
            오류가 발생했습니다.
          </UIToast>
        </Section>
      </Grid>

      <Section title={`Foundation / Icon (${Object.keys(iconPaths).length})`}>
        <Row>
          {(Object.keys(iconPaths) as IconName[]).map((name) => (
            <IconCell key={name}>
              <UIIcon name={name} />
              {name}
            </IconCell>
          ))}
        </Row>
      </Section>
    </Wrapper>
  );
}

function ColorRow() {
  return (
    <Row>
      <ThemedSwatch pick={(c) => c.Core.Brand.Primary} label="Brand" />
      <ThemedSwatch pick={(c) => c.Core.Brand.Secondary} label="Brand 50" />
      <ThemedSwatch pick={(c) => c.Core.Brand.Tertiary} label="Brand 10" />
      <ThemedSwatch pick={(c) => c.Core.Status.Positive} label="Positive" />
      <ThemedSwatch pick={(c) => c.Core.Status.Warning} label="Warning" />
      <ThemedSwatch pick={(c) => c.Core.Status.Negative} label="Negative" />
      <ThemedSwatch pick={(c) => c.Background.Standard.Secondary} label="BG 2" />
      <ThemedSwatch pick={(c) => c.Components.Translucent.Secondary} label="Transl 2" />
    </Row>
  );
}

const ThemedSwatchBox = styled.div<{
  $pick: (c: import("styled-components").DefaultTheme["Colors"]) => string;
}>`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${({ theme }) => theme.Component.Radius[300]};
  background: ${({ theme, $pick }) => $pick(theme.Colors)};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.Colors.Line.Outline};
`;

function ThemedSwatch({
  pick,
  label,
}: {
  pick: (c: import("styled-components").DefaultTheme["Colors"]) => string;
  label: string;
}) {
  return <ThemedSwatchBox $pick={pick} title={label} />;
}
