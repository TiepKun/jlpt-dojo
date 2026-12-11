import type {ReactNode} from 'react';
import {Layout, LayoutContent} from '@astryxdesign/core/Layout';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';

export function Page({title, lead, children}: {title: string; lead?: string; children: ReactNode}) {
  return (
    <Layout
      height="auto"
      contentWidth={1120}
      content={
        <LayoutContent padding={6}>
          <VStack gap={6}>
            <VStack gap={1}>
              <Heading level={1}>{title}</Heading>
              {lead && <Text color="secondary">{lead}</Text>}
            </VStack>
            {children}
          </VStack>
        </LayoutContent>
      }
    />
  );
}
