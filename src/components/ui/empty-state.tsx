import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type EmptyStateProps = {
  actionLabel?: string;
  description: string;
  onAction?: () => void;
  title: string;
  trailing?: ReactNode;
};

export function EmptyState({ actionLabel, description, onAction, title, trailing }: EmptyStateProps) {
  return (
    <Card style={styles.card}>
      <ThemedText type="smallBold">{title}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary" style={styles.description}>
        {description}
      </ThemedText>
      {actionLabel && onAction ? (
        <Button variant="secondary" onPress={onAction}>
          {actionLabel}
        </Button>
      ) : null}
      {trailing}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'stretch',
  },
  description: {
    marginBottom: Spacing.one,
  },
});
