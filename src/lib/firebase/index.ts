import { connectAuthEmulator, getAuth } from '@react-native-firebase/auth';
import {
  collection,
  connectFirestoreEmulator,
  doc,
  getFirestore,
} from '@react-native-firebase/firestore';
// Khởi tạo App Check trước khi dùng các dịch vụ Firebase khác.
import './appCheck';
import { firebaseEnv } from './config';

export const auth = getAuth();
export const db = getFirestore();

let emulatorConnected = false;
if (firebaseEnv.useEmulator && !emulatorConnected) {
  emulatorConnected = true;
  connectAuthEmulator(
    auth,
    `http://${firebaseEnv.emulatorHost}:${firebaseEnv.authPort}`,
  );
  connectFirestoreEmulator(db, firebaseEnv.emulatorHost, firebaseEnv.firestorePort);
}

// ---- Đường dẫn dữ liệu: users/{uid}/trips/{tripId}/activities|expenses ----
export const tripsCol = (uid: string) => collection(db, 'users', uid, 'trips');
export const tripDoc = (uid: string, tripId: string) =>
  doc(db, 'users', uid, 'trips', tripId);
export const activitiesCol = (uid: string, tripId: string) =>
  collection(db, 'users', uid, 'trips', tripId, 'activities');
export const activityDoc = (uid: string, tripId: string, id: string) =>
  doc(db, 'users', uid, 'trips', tripId, 'activities', id);
export const expensesCol = (uid: string, tripId: string) =>
  collection(db, 'users', uid, 'trips', tripId, 'expenses');
export const expenseDoc = (uid: string, tripId: string, id: string) =>
  doc(db, 'users', uid, 'trips', tripId, 'expenses', id);

export const packingCol = (uid: string, tripId: string) =>
  collection(db, 'users', uid, 'trips', tripId, 'packing');
export const packingDoc = (uid: string, tripId: string, id: string) =>
  doc(db, 'users', uid, 'trips', tripId, 'packing', id);

/** Sinh id tài liệu mới phía client (giữ id khi gửi lại sau lỗi). */
export const newId = (uid: string, tripId?: string, kind?: 'activities' | 'expenses' | 'packing') =>
  tripId && kind
    ? doc(collection(db, 'users', uid, 'trips', tripId, kind)).id
    : doc(tripsCol(uid)).id;
