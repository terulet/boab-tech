import React from 'react';
import { StyleSheet, View } from 'react-native';

import { CATEGORY_LABELS, PRIORITY_LABELS, STATUS_LABELS, isPendingStatus } from '@/domain/catalogs';
import { formatDateKey, isOverdue } from '@/domain/dates';
import { locationLabel } from '@/domain/issues';
import type { Issue, Photo } from '@/domain/types';

import { colors, priorityColor, spacing, statusColor } from '../theme';
import { Card } from './Card';
import { Chip } from './Chip';
import { PhotoThumb } from './PhotoThumb';
import { AppText } from './Text';

export interface IssueCardProps {
  issue: Issue;
  photos?: Photo[];
  number?: number;
  onPress?: () => void;
  footer?: React.ReactNode;
  testID?: string;
}

export function IssueCard({ issue, photos = [], number, onPress, footer, testID }: IssueCardProps) {
  const overdue = isPendingStatus(issue.status) && isOverdue(issue.dueDate);

  return (
    <Card
      testID={testID}
      onPress={onPress}
      accessibilityLabel={`Incidencia ${issue.title}`}
      accessibilityHint="Abre el editor de la incidencia">
      <View style={styles.header}>
        {number != null ? (
          <AppText variant="label" muted style={styles.number}>
            {String(number).padStart(2, '0')}
          </AppText>
        ) : null}
        <AppText variant="subheading" style={styles.title} numberOfLines={2}>
          {issue.title}
        </AppText>
      </View>

      <View style={styles.chips}>
        <Chip label={PRIORITY_LABELS[issue.priority]} color={priorityColor[issue.priority]} compact />
        <Chip label={STATUS_LABELS[issue.status]} color={statusColor[issue.status]} compact />
        <Chip label={CATEGORY_LABELS[issue.category]} compact />
        {overdue ? (
          <Chip
            label="Vencida"
            compact
            color={{ text: colors.danger, background: colors.dangerSoft }}
          />
        ) : null}
      </View>

      <AppText variant="caption" muted style={styles.meta}>
        {locationLabel(issue)}
        {issue.assignee ? ` · ${issue.assignee}` : ''}
        {issue.dueDate ? ` · Límite ${formatDateKey(issue.dueDate)}` : ''}
      </AppText>

      {issue.description ? (
        <AppText variant="caption" numberOfLines={2} style={styles.description}>
          {issue.description}
        </AppText>
      ) : null}

      {photos.length > 0 ? (
        <View style={styles.photos}>
          {photos.slice(0, 4).map((photo) => (
            <PhotoThumb key={photo.id} photo={photo} size={56} />
          ))}
          {photos.length > 4 ? (
            <AppText variant="caption" muted style={styles.more}>
              +{photos.length - 4}
            </AppText>
          ) : null}
        </View>
      ) : null}

      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  number: { paddingTop: 3 },
  title: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.sm },
  meta: { marginTop: spacing.sm },
  description: { marginTop: spacing.xs },
  photos: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.md },
  more: { marginLeft: spacing.xs },
  footer: { marginTop: spacing.md },
});
