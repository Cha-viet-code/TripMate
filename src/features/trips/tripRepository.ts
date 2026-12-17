import {
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from '@react-native-firebase/firestore';
import type { DocumentData } from '@react-native-firebase/firestore';
import { newId, tripDoc, tripsCol } from '../../lib/firebase';
import type { OnData, OnError } from '../../lib/firebase/listen';
import { int, str, strList } from '../../lib/firebase/snapshot';
import { runWrite } from '../../lib/firebase/write';
import { toFailure } from '../../lib/errors';
import type { Result, Trip, TripInput } from '../../types/domain';

function toTrip(id: string, d: DocumentData, pending: boolean): Trip {
  return {
    id,
    title: str(d.title),
    destination: str(d.destination),
    startDate: str(d.startDate),
    endDate: str(d.endDate),
    travelerCount: int(d.travelerCount, 1),
    budgetVnd: int(d.budgetVnd),
    members: strList(d.members),
    status: d.status === 'archived' ? 'archived' : 'active',
    pending,
  };
}

/** Danh sách chuyến đang hoạt động. Bắt buộc lọc status == active (Rules không phải bộ lọc). */
export function subscribeActiveTrips(uid: string, onData: OnData<Trip[]>, onError: OnError) {
  const q = query(tripsCol(uid), where('status', '==', 'active'));
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    snap => {
      const trips = snap.docs.map(s =>
        toTrip(s.id, s.data(), s.metadata.hasPendingWrites),
      );
      trips.sort((a, b) =>
        a.startDate === b.startDate
          ? a.id.localeCompare(b.id)
          : a.startDate.localeCompare(b.startDate),
      );
      onData(trips, { fromCache: snap.metadata.fromCache });
    },
    err => onError(toFailure(err)),
  );
}

/** Một chuyến. Trả null khi không tồn tại. Chuyến đã lưu trữ bị Rules từ chối. */
export function subscribeTrip(
  uid: string,
  tripId: string,
  onData: OnData<Trip | null>,
  onError: OnError,
) {
  return onSnapshot(
    tripDoc(uid, tripId),
    { includeMetadataChanges: true },
    snap => {
      const d = snap.data();
      onData(d ? toTrip(snap.id, d, snap.metadata.hasPendingWrites) : null, {
        fromCache: snap.metadata.fromCache,
      });
    },
    err => onError(toFailure(err)),
  );
}

export const newTripId = (uid: string) => newId(uid);

export function createTrip(uid: string, tripId: string, input: TripInput): Promise<Result<string>> {
  const write = setDoc(tripDoc(uid, tripId), {
    ...input,
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return runWrite(write, tripId);
}

export function updateTrip(uid: string, tripId: string, input: TripInput): Promise<Result<string>> {
  const write = updateDoc(tripDoc(uid, tripId), {
    ...input,
    updatedAt: serverTimestamp(),
  });
  return runWrite(write, tripId);
}

/** Xóa khỏi danh sách = xóa mềm (status → archived). */
export function archiveTrip(uid: string, tripId: string): Promise<Result<string>> {
  const write = updateDoc(tripDoc(uid, tripId), {
    status: 'archived',
    updatedAt: serverTimestamp(),
  });
  return runWrite(write, tripId);
}
