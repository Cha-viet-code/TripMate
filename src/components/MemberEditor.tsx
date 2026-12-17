import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { TextField } from './TextField';
import { MAX_MEMBER_NAME, MAX_MEMBERS, normalizeMembers } from '../lib/validation';
import { colors, fontSize, radius, spacing, touchTarget } from '../theme';

interface Props {
  members: string[];
  onChange: (members: string[]) => void;
  error?: string;
}

/** Thêm/bớt tên thành viên nhóm để chia tiền. */
export function MemberEditor({ members, onChange, error }: Props) {
  const [name, setName] = useState('');
  const add = () => {
    const next = normalizeMembers([...members, name]);
    if (next.length <= MAX_MEMBERS) {
      onChange(next);
    }
    setName('');
  };
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Thành viên nhóm (để chia tiền, tùy chọn)</Text>
      {members.length > 0 ? (
        <View style={styles.chips}>
          {members.map(m => (
            <Pressable
              key={m}
              accessibilityRole="button"
              accessibilityLabel={`Bỏ ${m} khỏi nhóm`}
              onPress={() => onChange(members.filter(x => x !== m))}
              style={styles.chip}>
              <Text style={styles.chipText}>{m}</Text>
              <Text style={styles.remove}>×</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <View style={styles.row}>
        <View style={styles.flex}>
          <TextField
            label="Tên thành viên"
            value={name}
            onChangeText={setName}
            maxLength={MAX_MEMBER_NAME}
            placeholder="Ví dụ: Minh"
            returnKeyType="done"
            onSubmitEditing={add}
            error={error}
          />
        </View>
        <View style={styles.addBtn}>
          <Button label="Thêm" variant="secondary" onPress={add} disabled={!name.trim()} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.xs },
  label: { fontSize: fontSize.small, color: colors.text, fontWeight: '600', marginBottom: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: touchTarget - 8,
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.primaryContainer,
  },
  chipText: { fontSize: fontSize.small, color: colors.navy, fontWeight: '700' },
  remove: { fontSize: fontSize.subtitle, color: colors.navy, paddingHorizontal: spacing.xs },
  row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
  addBtn: { marginTop: 22, minWidth: 88 },
});
