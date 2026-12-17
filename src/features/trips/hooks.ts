import { useSubscription } from '../../lib/firebase/useSubscription';
import { subscribeActiveTrips, subscribeTrip } from './tripRepository';
import { subscribeActivities } from '../itinerary/activityRepository';
import { subscribeExpenses } from '../expenses/expenseRepository';
import { subscribePacking } from '../packing/packingRepository';
import type { Activity, Expense, PackingItem, Trip } from '../../types/domain';

export const useActiveTrips = (uid: string) =>
  useSubscription<Trip[]>((ok, fail) => subscribeActiveTrips(uid, ok, fail), [uid]);

export const useTrip = (uid: string, tripId: string | undefined) =>
  useSubscription<Trip | null>(
    (ok, fail) => {
      if (!tripId) {
        ok(null, { fromCache: false });
        return () => {};
      }
      return subscribeTrip(uid, tripId, ok, fail);
    },
    [uid, tripId],
  );

export const useActivities = (uid: string, tripId: string | undefined) =>
  useSubscription<Activity[]>(
    (ok, fail) => {
      if (!tripId) {
        ok([], { fromCache: false });
        return () => {};
      }
      return subscribeActivities(uid, tripId, ok, fail);
    },
    [uid, tripId],
  );

export const useExpenses = (uid: string, tripId: string) =>
  useSubscription<Expense[]>(
    (ok, fail) => subscribeExpenses(uid, tripId, ok, fail),
    [uid, tripId],
  );

export const usePacking = (uid: string, tripId: string) =>
  useSubscription<PackingItem[]>(
    (ok, fail) => subscribePacking(uid, tripId, ok, fail),
    [uid, tripId],
  );
