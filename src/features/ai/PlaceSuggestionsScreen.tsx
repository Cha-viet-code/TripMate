import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { LoadingView } from '../../components/LoadingView';
import { MultiChipGroup } from '../../components/MultiChipGroup';
import { useBottomInset } from '../../components/useBottomInset';
import { StatusBanner } from '../../components/StatusBanner';
import { enumerateDates } from '../../lib/dates';
import { formatVnd } from '../../lib/format';
import {
  PLACE_INTERESTS,
  TIME_SLOT_LABELS,
  TIME_SLOT_START,
  type PlaceInterest,
  type PlaceSuggestion,
} from '../../lib/placeSuggestions';
import type { TripScreenProps } from '../../navigation/types';
import { colors, fontSize, hues, radius, spacing, type HueColors } from '../../theme';
import { useUid } from '../auth/AuthContext';
import { useActivities, useTrip } from '../trips/hooks';
import { suggestPlaces } from './aiPlaces';

const LABELS = PLACE_INTERESTS.map(i => i.label);
/** Màu theo buổi: sáng vàng, trưa cam, chiều hồng, tối tím. */
const SLOT_HUE: Record<PlaceSuggestion['bestTime'], HueColors> = {
  sang: hues.mango,
  trua: hues.coral,
  chieu: hues.pink,
  toi: hues.violet,
};
const toValues = (labels: string[]) =>
  PLACE_INTERESTS.filter(i => labels.includes(i.label)).map(i => i.value as PlaceInterest);

/** AI gợi ý địa điểm cho chuyến (Gemini qua Firebase AI Logic). */
export function PlaceSuggestionsScreen({ navigation, route }: TripScreenProps<'PlaceSuggestions'>) {
  const { tripId, date } = route.params;
  const uid = useUid();
  const bottom = useBottomInset();
  const trip = useTrip(uid, tripId);
  const activities = useActivities(uid, tripId);
  const [interests, setInterests] = useState<string[]>([]);
  const [places, setPlaces] = useState<PlaceSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!trip.data) {
    return trip.error ? (
      <View style={styles.pad}>
        <StatusBanner kind="error" message={trip.error.message} />
      </View>
    ) : (
      <LoadingView />
    );
  }
  const t = trip.data;
  const days = enumerateDates(t.startDate, t.endDate).length;

  const ask = async () => {
    setLoading(true);
    setError(null);
    const r = await suggestPlaces({
      destination: t.destination,
      days,
      travelers: t.travelerCount,
      budgetVnd: t.budgetVnd,
      interests: toValues(interests),
      existing: (activities.data ?? []).map(a => a.title),
    });
    setLoading(false);
    if (r.ok) {
      setPlaces(r.data);
    } else {
      setError(r.message);
    }
  };

  const addToSchedule = (p: PlaceSuggestion) =>
    navigation.navigate('ActivityForm', {
      tripId,
      date: date ?? t.startDate,
      prefill: {
        title: p.name,
        locationText: [p.name, p.area].filter(Boolean).join(', ').slice(0, 150),
        startTime: TIME_SLOT_START[p.bestTime],
        note: p.description.slice(0, 500),
      },
    });

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: spacing.xl + bottom }]}>
      <Card icon="sparkle" hue="violet" title={`Gợi ý ở ${t.destination}`} aside={`${days} ngày · ${t.travelerCount} người`}>
        <Text style={styles.muted}>Chọn điều bạn thích (có thể bỏ trống), AI sẽ đề xuất địa điểm phù hợp.</Text>
        <MultiChipGroup accessibilityLabel="Sở thích" options={LABELS} selected={interests} onChange={setInterests} />
        <Button icon="sparkle" label={places.length > 0 ? 'Gợi ý lại' : 'Gợi ý bằng AI'} onPress={ask} loading={loading} />
      </Card>

      {error ? <StatusBanner kind="error" message={error} actionLabel="Thử lại" onAction={ask} /> : null}
      {loading && places.length === 0 ? <LoadingView message="AI đang tìm địa điểm…" /> : null}

      {places.map(p => (
        <Card key={p.name}>
          <View style={styles.head}>
            <Text style={styles.name}>{p.name}</Text>
            <Text style={[styles.slot, { color: SLOT_HUE[p.bestTime].onSolid, backgroundColor: SLOT_HUE[p.bestTime].solid }]}>{TIME_SLOT_LABELS[p.bestTime]}</Text>
          </View>
          {p.area ? (
            <View style={styles.areaRow}>
              <Icon name="pin" size={16} />
              <Text style={styles.area}>{p.area}</Text>
            </View>
          ) : null}
          {p.description ? <Text style={styles.desc}>{p.description}</Text> : null}
          <Text style={styles.cost}>
            {p.estimatedCostVnd > 0 ? `Khoảng ${formatVnd(p.estimatedCostVnd)}/người` : 'Miễn phí hoặc tùy chọn'}
          </Text>
          <Button label="Thêm vào lịch trình" variant="secondary" onPress={() => addToSchedule(p)} />
        </Card>
      ))}

      {places.length > 0 ? (
        <Text style={styles.disclaimer}>
          Gợi ý do AI tạo, giá và giờ mở cửa có thể đã thay đổi. Hãy kiểm tra lại trước khi đi.
        </Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pad: { padding: spacing.md },
  content: { padding: spacing.md, gap: spacing.md },
  muted: { fontSize: fontSize.small, color: colors.textMuted },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  name: { flex: 1, fontSize: fontSize.subtitle, fontWeight: '700', color: colors.text },
  slot: {
    fontSize: fontSize.caption,
    fontWeight: '700',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  areaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  area: { fontSize: fontSize.small, color: colors.primary, fontWeight: '600', flexShrink: 1 },
  desc: { fontSize: fontSize.body, color: colors.text, lineHeight: 22 },
  cost: { fontSize: fontSize.small, color: colors.textMuted },
  disclaimer: { fontSize: fontSize.caption, color: colors.textMuted, textAlign: 'center' },
});
