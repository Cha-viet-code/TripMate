import {
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from '@react-native-firebase/firestore';
import type { DocumentData } from '@react-native-firebase/firestore';
import { activitiesCol, activityDoc, newId } from '../../lib/firebase';
import type { OnData, OnError } from '../../lib/firebase/listen';
import { bool, str } from '../../lib/firebase/snapshot';
import { runWrite } from '../../lib/firebase/write';
import { sortActivities } from '../../lib/activities';
import { toFailure } from '../../lib/errors';
import type { Activity, ActivityInput, Result } from '../../types/domain';

function toActivity(id: string, d: DocumentData, pending: boolean): Activity {
  return {
    id,
    date: str(d.date),
    startTime: str(d.startTime),
    title: str(d.title),
    locationText: str(d.locationText),
    note: str(d.note),
    isDone: bool(d.isDone),
    pending,
  };
}

/** Toàn bộ hoạt động của chuyến, đã sắp theo ngày, giờ, id (U02). */
export function subscribeActivities(
  uid: string,
  tripId: string,
  onData: OnData<Activity[]>,
  onError: OnError,
) {
  return onSnapshot(
    activitiesCol(uid, tripId),
    { includeMetadataChanges: true },
    snap => {
      const list = snap.docs.map(s =>
        toActivity(s.id, s.data(), s.metadata.hasPendingWrites),
      );
      onData(sortActivities(list), { fromCache: snap.metadata.fromCache });
    },
    err => onError(toFailure(err)),
  );
}

export const newActivityId = (uid: string, tripId: string) =>
  newId(uid, tripId, 'activities');

export function createActivity(
  uid: string,
  tripId: string,
  id: string,
  input: ActivityInput,
): Promise<Result<string>> {
  const write = setDoc(activityDoc(uid, tripId, id), {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return runWrite(write, id);
}

export function updateActivity(
  uid: string,
  tripId: string,
  id: string,
  input: ActivityInput,
): Promise<Result<string>> {
  const write = updateDoc(activityDoc(uid, tripId, id), {
    ...input,
    updatedAt: serverTimestamp(),
  });
  return runWrite(write, id);
}

/** US03: đánh dấu hoặc bỏ đánh dấu hoàn thành. */
export function setActivityDone(
  uid: string,
  tripId: string,
  id: string,
  isDone: boolean,
): Promise<Result<string>> {
  const write = updateDoc(activityDoc(uid, tripId, id), {
    isDone,
    updatedAt: serverTimestamp(),
  });
  return runWrite(write, id);
}

export function deleteActivity(uid: string, tripId: string, id: string): Promise<Result<string>> {
  return runWrite(deleteDoc(activityDoc(uid, tripId, id)), id);
}
