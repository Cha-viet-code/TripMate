import React from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { colors, fontSize, radius, shadow, spacing } from '../theme';

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

/** Hộp xác nhận: nêu hậu quả ngắn gọn, nút Hủy là mặc định (đặt trước). */
export function ConfirmDialog({ visible, title, message, confirmLabel, onConfirm, onCancel, loading }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card} accessibilityViewIsModal>
          <View style={styles.icon}>
            <Text style={styles.iconText}>!</Text>
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <Button label="Hủy" variant="secondary" onPress={onCancel} disabled={loading} flex />
            <Button label={confirmLabel} variant="danger" onPress={onConfirm} loading={loading} flex />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(27, 54, 93, 0.55)', justifyContent: 'center', padding: spacing.lg },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm, ...shadow.raised },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.dangerSurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  iconText: { color: colors.danger, fontSize: fontSize.title, fontWeight: '800' },
  title: { fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text },
  message: { fontSize: fontSize.body, color: colors.textMuted, lineHeight: 22 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
});
