import React, { useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { CheckMark } from '../../components/CheckMark';
import { ChipGroup } from '../../components/ChipGroup';
import { Icon } from '../../components/Icon';
import { useBottomInset } from '../../components/useBottomInset';
import { LoadingView } from '../../components/LoadingView';
import { ProgressBar } from '../../components/ProgressBar';
import { StatusBanner } from '../../components/StatusBanner';
import { SyncBadge } from '../../components/SyncBadge';
import { TextField } from '../../components/TextField';
import { enumerateDates } from '../../lib/dates';
import { missingSuggestions, PACKING_GROUP_LABELS, suggestPacking, tripKind } from '../../lib/packing';
import type { TripTabScreenProps } from '../../navigation/types';
import { PACKING_GROUPS, type PackingGroup, type PackingItem } from '../../types/domain';
import { colors, fontSize, hues, radius, shadow, spacing, touchTarget, type HueColors } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { usePacking } from '../trips/hooks';
import { useTripDetail } from '../trips/TripDetailContext';
import { addPackingItem, addPackingItems, deletePackingItem, setPacked } from './packingRepository';

const GROUP_OPTIONS = PACKING_GROUPS.map(g => ({ value: g, label: PACKING_GROUP_LABELS[g] }));
/** Tông màu của từng nhóm đồ. */
const GROUP_HUE: Record<PackingGroup, HueColors> = {
  giay_to: hues.coral,
  quan_ao: hues.violet,
  ve_sinh: hues.sky,
  dien_tu: hues.mango,
  suc_khoe: hues.leaf,
  khac: hues.pink,
};
const KIND_LABEL = { bien: 'chuyến biển', nui: 'vùng núi, trời lạnh', thanh_pho: 'thành phố' } as const;

/** Checklist đồ cần mang: gợi ý sẵn theo điểm đến và số ngày, tích khi đã xếp vào vali. */
export function PackingScreen(_props: TripTabScreenProps<'Packing'>) {
  const uid = useUid();
  const bottom = useBottomInset();
  const { trip } = useTripDetail();
  const packing = usePacking(uid, trip.id);
  const [title, setTitle] = useState('');
  const [group, setGroup] = useState<PackingGroup>('khac');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!packing.data) {
    return packing.error ? (
      <View style={styles.pad}>
        <StatusBanner kind="error" message={packing.error.message} actionLabel="Thử lại" onAction={packing.retry} />
      </View>
    ) : (
      <LoadingView message="Đang tải danh sách đồ…" />
    );
  }

  const items = packing.data;
  const days = enumerateDates(trip.startDate, trip.endDate).length;
  const missing = missingSuggestions(suggestPacking(trip.destination, days), items.map(i => i.title));
  const packed = items.filter(i => i.isPacked).length;

  const run = async (fn: () => Promise<{ ok: boolean; message?: string }>) => {
    setBusy(true);
    setError(null);
    const r = await fn();
    setBusy(false);
    if (!r.ok) {
      setError(r.message ?? 'Có lỗi xảy ra');
    }
    return r.ok;
  };

  const addSuggestions = () =>
    run(() => addPackingItems(uid, trip.id, missing.map(m => ({ ...m, isPacked: false }))));

  const addCustom = async () => {
    const t = title.trim();
    if (!t) {
      return;
    }
    if (await run(() => addPackingItem(uid, trip.id, { title: t.slice(0, 100), group, isPacked: false }))) {
      setTitle('');
    }
  };

  const sections = PACKING_GROUPS.map(g => ({ group: g, data: items.filter(i => i.group === g) })).filter(
    s => s.data.length > 0,
  );

  return (
    <SectionList
      sections={sections}
      keyExtractor={i => i.id}
      stickySectionHeadersEnabled={false}
      contentContainerStyle={[styles.list, { paddingBottom: spacing.xl + bottom }]}
      ListHeaderComponent={
        <View style={styles.header}>
          {items.length > 0 ? (
            <Card icon="suitcase" hue="leaf" title="Đã xếp vào vali" aside={`${packed}/${items.length}`}>
              <ProgressBar percent={(packed / items.length) * 100} color={packed === items.length ? colors.success : colors.accent} trackColor={hues.leaf.soft} />
              {packed === items.length ? <Text style={styles.done}>Đã đủ đồ, sẵn sàng lên đường!</Text> : null}
            </Card>
          ) : null}
          {missing.length > 0 ? (
            <Card icon="sparkle" hue="mango" title="Gợi ý cho chuyến này">
              <Text style={styles.muted}>
                {trip.destination} được xếp vào nhóm {KIND_LABEL[tripKind(trip.destination)]}, {days} ngày. Có {missing.length} món
                bạn chưa có trong danh sách.
              </Text>
              <Button label={`Thêm ${missing.length} món gợi ý`} onPress={addSuggestions} loading={busy} />
            </Card>
          ) : null}
          <Card icon="plus" hue="violet" title="Thêm món khác">
            <ChipGroup accessibilityLabel="Nhóm đồ" options={GROUP_OPTIONS} selected={group} onSelect={setGroup} />
            <TextField
              label="Tên món"
              value={title}
              onChangeText={setTitle}
              maxLength={100}
              placeholder="Ví dụ: Máy ảnh"
              returnKeyType="done"
              onSubmitEditing={addCustom}
            />
            <Button label="Thêm vào danh sách" variant="secondary" onPress={addCustom} disabled={!title.trim() || busy} />
          </Card>
          {error ? <StatusBanner kind="error" message={error} /> : null}
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text style={[styles.section, { color: GROUP_HUE[section.group].ink, backgroundColor: GROUP_HUE[section.group].soft }]}>
          {PACKING_GROUP_LABELS[section.group]} · {section.data.filter(i => i.isPacked).length}/{section.data.length}
        </Text>
      )}
      renderItem={({ item }) => (
        <PackingRow
          item={item}
          onToggle={() => run(() => setPacked(uid, trip.id, item.id, !item.isPacked))}
          onDelete={() => run(() => deletePackingItem(uid, trip.id, item.id))}
        />
      )}
    />
  );
}

function PackingRow({ item, onToggle, onDelete }: { item: PackingItem; onToggle: () => void; onDelete: () => void }) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.isPacked }}
        accessibilityLabel={item.title}
        onPress={onToggle}
        style={styles.rowMain}>
        <CheckMark
          checked={item.isPacked}
          color={GROUP_HUE[item.group].solid}
          onColor={GROUP_HUE[item.group].onSolid}
          radius={radius.sm}
        />
        <Text style={[styles.title, item.isPacked && styles.titleDone]} numberOfLines={2}>
          {item.title}
        </Text>
        {item.pending ? <SyncBadge /> : null}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`Xóa ${item.title}`} onPress={onDelete} style={styles.del}>
        <Icon name="close" size={18} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.md },
  list: { padding: spacing.md },
  header: { gap: spacing.md, marginBottom: spacing.sm },
  muted: { fontSize: fontSize.small, color: colors.textMuted, lineHeight: 20 },
  done: { fontSize: fontSize.small, color: colors.success, fontWeight: '700' },
  section: {
    fontSize: fontSize.small,
    fontWeight: '700',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
    ...shadow.card,
  },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 56, paddingLeft: spacing.md },
  title: { flex: 1, fontSize: fontSize.body, color: colors.text },
  titleDone: { color: colors.textMuted, textDecorationLine: 'line-through' },
  del: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
});
