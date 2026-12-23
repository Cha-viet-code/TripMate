import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Icon } from './Icon';
import { TextField } from './TextField';
import { MAX_MEMBER_NAME, MAX_MEMBERS, normalizeMembers } from '../lib/validation';
import { colors, fontSize, hueAt, radius, spacing, touchTarget } from '../theme';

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
          {members.map((m, i) => (
            <Pressable
              key={m}
              accessibilityRole="button"
              accessibilityLabel={`Bỏ ${m} khỏi nhóm`}
              onPress={() => onChange(members.filter(x => x !== m))}
              style={[styles.chip, { backgroundColor: hueAt(i).soft }]}>
              <Avatar name={m} index={i} size={28} />
              <Text style={styles.chipText}>{m}</Text>
              <Icon name="close" size={16} color={colors.ink} />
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
    paddingLeft: spacing.xs + 2,
    paddingRight: spacing.sm + 4,
    borderRadius: radius.full,
  },
  chipText: { fontSize: fontSize.small, color: colors.ink, fontWeight: '700' },
  row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
  addBtn: { marginTop: 26, minWidth: 96 },
});
