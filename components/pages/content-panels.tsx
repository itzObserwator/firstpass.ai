'use client';
import { Tabs } from 'radix-ui';
import { type ReactNode } from 'react';

/** All plans are rendered; mobile uses the same selectable-panel pattern as home. */
export function ContentPanels({
  labels,
  children,
}: {
  labels: string[];
  children: ReactNode[];
}) {
  return (
    <Tabs.Root defaultValue="0" className="live-plan-selector">
      <Tabs.List aria-label="Compare plans" className="live-plan-tabs">
        {labels.map((label, i) => (
          <Tabs.Trigger value={String(i)} key={label}>
            {label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <div className="live-plans">
        {children.map((child, i) => (
          <Tabs.Content value={String(i)} forceMount className="live-plan-panel" key={i}>
            {child}
          </Tabs.Content>
        ))}
      </div>
    </Tabs.Root>
  );
}
