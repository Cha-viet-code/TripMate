import React from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Icon } from '../../components/Icon';
import { LoadingView } from '../../components/LoadingView';
import { useBottomInset } from '../../components/useBottomInset';
import { StatusBanner } from '../../components/StatusBanner';
import { formatVnd } from '../../lib/format';
import { settle } from '../../lib/split';
import type { TripScreenProps } from '../../navigation/types';
import { colors, fontSize, hues, radius, spacing } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { useExpenses, useTrip } from '../trips/hooks';

/** Chia tiền nhóm: ai đã trả bao nhiêu, ai cần chuyển cho ai. */
export function SettlementScreen({ navigation, route }: TripScreenProps<'Settlement'>) {
  const { tripId } = route.params;
  const uid = useUid();
  const bottom = useBottomInset();
  const trip = useTrip(uid, tripId);
  const expenses = useExpenses(uid, tripId);

  const error = trip.error ?? expenses.error;
  if (error) {
    return (
      <View style={styles.pad}>
        <StatusBanner kind="error" message={error.message} />
      </View>
    );
  }
  if (!trip.data || !expenses.data) {
    return <LoadingView />;
  }
  const members = trip.data.members;
  if (members.length < 2) {
    return (
      <EmptyState
        icon="users"
        title="Chưa có nhóm để chia tiền"
        message="Thêm ít nhất 2 thành viên trong phần Sửa chuyến, rồi ghi ai đã trả cho từng khoản chi."
        actionLabel="Thêm thành viên"
        onAction={() => navigation.navigate('TripForm', { tripId })}
      />
    );
  }

  const s = settle(members, expenses.data);
  const shareText = [
    `Chia tiền chuyến ${trip.data.title}:`,
    ...(s.transfers.length > 0
      ? s.transfers.map(t => `• ${t.from} chuyển ${t.to} ${formatVnd(t.amount)}`)
      : ['• Mọi người đã cân bằng, không ai nợ ai.']),
  ].join('\n');

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xl + bottom }]}>
      {s.unassignedCount > 0 ? (
        <StatusBanner
          kind="warning"
          message={`${s.unassignedCount} khoản (${formatVnd(s.unassignedVnd)}) chưa ghi người trả nên chưa được chia. Mở khoản chi và chọn "Ai đã trả?".`}
        />
      ) : null}

      <Card icon="wallet" hue="coral" title="Cần chuyển tiền">
        {s.transfers.length === 0 ? (
          <Text style={styles.muted}>Mọi người đã cân bằng, không ai nợ ai.</Text>
        ) : (
          s.transfers.map(t => (
            <View key={`${t.from}-${t.to}`} style={styles.transfer}>
              <Avatar name={t.from} index={members.indexOf(t.from)} />
              <Icon name="forward" size={16} color={colors.textMuted} />
              <Avatar name={t.to} index={members.indexOf(t.to)} />
              <Text style={styles.transferText}>
                <Text style={styles.bold}>{t.from}</Text> chuyển cho <Text style={styles.bold}>{t.to}</Text>
              </Text>
              <Text style={styles.amount}>{formatVnd(t.amount)}</Text>
            </View>
          ))
        )}
      </Card>

      <Card icon="users" hue="violet" title="Từng thành viên">
        <View style={styles.headRow}>
          <Text style={[styles.cell, styles.headText, styles.nameCell]}>Tên</Text>
          <Text style={[styles.cell, styles.headText]}>Đã trả</Text>
          <Text style={[styles.cell, styles.headText]}>Phải chịu</Text>
          <Text style={[styles.cell, styles.headText]}>Chênh lệch</Text>
        </View>
        {s.balances.map(b => (
          <View key={b.name} style={styles.row}>
            <View style={[styles.nameCell, styles.member]}>
              <Avatar name={b.name} index={members.indexOf(b.name)} size={24} />
              <Text style={[styles.memberName, styles.bold]} numberOfLines={1}>{b.name}</Text>
            </View>
            <Text style={styles.cell}>{formatVnd(b.paid)}</Text>
            <Text style={styles.cell}>{formatVnd(b.share)}</Text>
            <Text style={[styles.cell, b.net > 0 ? styles.plus : b.net < 0 ? styles.minus : null]}>
              {b.net > 0 ? `Nhận ${formatVnd(b.net)}` : b.net < 0 ? `Nợ ${formatVnd(-b.net)}` : 'Hòa'}
            </Text>
          </View>
        ))}
      </Card>

      <Button label="Chia sẻ kết quả" variant="secondary" onPress={() => Share.share({ message: shareText })} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.md },
  content: { padding: spacing.md, gap: spacing.md },
  muted: { fontSize: fontSize.body, color: colors.textMuted },
  transfer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: hues.coral.soft,
    borderRadius: radius.md,
    padding: spacing.sm + 4,
  },
  transferText: { flex: 1, fontSize: fontSize.small, color: colors.text },
  bold: { fontWeight: '700', color: colors.text },
  amount: { fontSize: fontSize.body, fontWeight: '800', color: hues.coral.ink },
  headRow: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: spacing.xs },
  headText: { color: colors.textMuted, fontWeight: '700' },
  member: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  memberName: { flexShrink: 1, fontSize: fontSize.caption },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.xs + 2 },
  cell: { flex: 1, fontSize: fontSize.caption, color: colors.text },
  nameCell: { flex: 1.1 },
  plus: { color: colors.success, fontWeight: '700' },
  minus: { color: colors.danger, fontWeight: '700' },
});
