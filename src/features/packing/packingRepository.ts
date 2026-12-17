import {
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from '@react-native-firebase/firestore';
import type { DocumentData } from '@react-native-firebase/firestore';
import { db, newId, packingCol, packingDoc } from '../../lib/firebase';
import type { OnData, OnError } from '../../lib/firebase/listen';
import { bool, str } from '../../lib/firebase/snapshot';
import { runWrite } from '../../lib/firebase/write';
import { toFailure } from '../../lib/errors';
import { PACKING_GROUPS, type PackingGroup, type PackingInput, type PackingItem, type Result } from '../../types/domain';

const toGroup = (v: unknown): PackingGroup => PACKING_GROUPS.find(g => g === v) ?? 'khac';

function toItem(id: string, d: DocumentData, pending: boolean): PackingItem {
  return { id, title: str(d.title), group: toGroup(d.group), isPacked: bool(d.isPacked), pending };
}

/** Đồ cần mang, sắp theo nhóm rồi theo tên. */
export function subscribePacking(uid: string, tripId: string, onData: OnData<PackingItem[]>, onError: OnError) {
  return onSnapshot(
    packingCol(uid, tripId),
    { includeMetadataChanges: true },
    snap => {
      const list = snap.docs.map(s => toItem(s.id, s.data(), s.metadata.hasPendingWrites));
      list.sort(
        (a, b) =>
          PACKING_GROUPS.indexOf(a.group) - PACKING_GROUPS.indexOf(b.group) || a.title.localeCompare(b.title, 'vi'),
      );
      onData(list, { fromCache: snap.metadata.fromCache });
    },
    err => onError(toFailure(err)),
  );
}

export function addPackingItems(uid: string, tripId: string, items: ReadonlyArray<PackingInput>): Promise<Result<number>> {
  const batch = writeBatch(db);
  for (const item of items) {
    batch.set(packingDoc(uid, tripId, newId(uid, tripId, 'packing')), {
      ...item,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  return runWrite(batch.commit(), items.length);
}

export function addPackingItem(uid: string, tripId: string, item: PackingInput): Promise<Result<string>> {
  const id = newId(uid, tripId, 'packing');
  const write = setDoc(packingDoc(uid, tripId, id), {
    ...item,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return runWrite(write, id);
}

export function setPacked(uid: string, tripId: string, id: string, isPacked: boolean): Promise<Result<string>> {
  return runWrite(updateDoc(packingDoc(uid, tripId, id), { isPacked, updatedAt: serverTimestamp() }), id);
}

export function deletePackingItem(uid: string, tripId: string, id: string): Promise<Result<string>> {
  return runWrite(deleteDoc(packingDoc(uid, tripId, id)), id);
}
