import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  BASE_IQ,
  computeDeletionDeadlineMs,
  evaluateAccountDeletionState,
  getIqRankTitle,
  sanitizeLeaderboardEntry,
  sanitizePlayerProfileForWrite,
} from '../game/scoring';
import type { LeaderboardEntry, PlayerProfile } from '../types/game';
import { OperationType, db, handleFirestoreError } from './config';

export interface LoadPlayerProfileResult {
  profile: PlayerProfile;
  isFirstLogin: boolean;
  wasRestored: boolean;
  wasExpiredReset: boolean;
}

export function buildDefaultProfileFromUser(user: User): PlayerProfile {
  const fallbackName = user.email ? user.email.split('@')[0] : 'Crafter';
  return sanitizePlayerProfileForWrite({
    uid: user.uid,
    email: user.email || `${user.uid}@craftiq.local`,
    displayName: user.displayName || fallbackName,
    photoURL: user.photoURL || '',
    iqLevel: BASE_IQ,
    points: 0,
    totalAnswered: 0,
    easyCorrect: 0,
    normalCorrect: 0,
    hardCorrect: 0,
    easyProgress: 0,
    normalProgress: 0,
    hardProgress: 0,
    currentStreak: 0,
    bestStreak: 0,
    answeredIds: [],
    scheduledDeletionAt: 0,
  });
}

export async function loadOrCreatePlayerProfile(
  user: User
): Promise<LoadPlayerProfileResult> {
  const playerPath = `players/${user.uid}`;
  const playerRef = doc(db, 'players', user.uid);
  const leaderboardRef = doc(db, 'leaderboard', user.uid);

  try {
    const snap = await getDoc(playerRef);
    let wasExpiredReset = false;

    if (snap.exists()) {
      const data = snap.data();
      const rawDeletionAt =
        typeof data.scheduledDeletionAt === 'number' ? data.scheduledDeletionAt : 0;
      const deletionStatus = evaluateAccountDeletionState(rawDeletionAt, Date.now());

      if (deletionStatus.state === 'expired') {
        // 7-day grace window expired: permanently remove previous account data and start fresh.
        const purgeBatch = writeBatch(db);
        purgeBatch.delete(playerRef);
        purgeBatch.delete(leaderboardRef);
        await purgeBatch.commit();
        wasExpiredReset = true;
      } else {
        const wasRestored = deletionStatus.state === 'pending_restore';
        const restored = sanitizePlayerProfileForWrite({
          uid: user.uid,
          email: typeof data.email === 'string' ? data.email : user.email || '',
          displayName:
            typeof data.displayName === 'string'
              ? data.displayName
              : user.displayName || 'Crafter',
          photoURL: typeof data.photoURL === 'string' ? data.photoURL : user.photoURL || '',
          iqLevel: typeof data.iqLevel === 'number' ? data.iqLevel : BASE_IQ,
          points: typeof data.points === 'number' ? data.points : 0,
          totalAnswered: typeof data.totalAnswered === 'number' ? data.totalAnswered : 0,
          easyCorrect: typeof data.easyCorrect === 'number' ? data.easyCorrect : 0,
          normalCorrect: typeof data.normalCorrect === 'number' ? data.normalCorrect : 0,
          hardCorrect: typeof data.hardCorrect === 'number' ? data.hardCorrect : 0,
          easyProgress: typeof data.easyProgress === 'number' ? data.easyProgress : 0,
          normalProgress: typeof data.normalProgress === 'number' ? data.normalProgress : 0,
          hardProgress: typeof data.hardProgress === 'number' ? data.hardProgress : 0,
          currentStreak: typeof data.currentStreak === 'number' ? data.currentStreak : 0,
          bestStreak: typeof data.bestStreak === 'number' ? data.bestStreak : 0,
          answeredIds: Array.isArray(data.answeredIds) ? data.answeredIds : [],
          scheduledDeletionAt: 0,
        });

        const needsMigration =
          typeof data.easyProgress !== 'number' ||
          typeof data.normalProgress !== 'number' ||
          typeof data.hardProgress !== 'number';

        const lbSnap = await getDoc(leaderboardRef);
        const lbPayload = sanitizeLeaderboardEntry(restored);

        if (wasRestored || needsMigration || !lbSnap.exists()) {
          const batch = writeBatch(db);
          if (wasRestored || needsMigration) {
            batch.update(playerRef, {
              easyProgress: restored.easyProgress,
              normalProgress: restored.normalProgress,
              hardProgress: restored.hardProgress,
              scheduledDeletionAt: 0,
              updatedAt: serverTimestamp(),
            });
          }
          if (!lbSnap.exists()) {
            batch.set(leaderboardRef, {
              ...lbPayload,
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.update(leaderboardRef, {
              displayName: lbPayload.displayName,
              photoURL: lbPayload.photoURL,
              iqLevel: lbPayload.iqLevel,
              points: lbPayload.points,
              totalAnswered: lbPayload.totalAnswered,
              hardCorrect: lbPayload.hardCorrect,
              bestStreak: lbPayload.bestStreak,
              rankTitle: lbPayload.rankTitle,
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
        }

        return {
          profile: restored,
          isFirstLogin: false,
          wasRestored,
          wasExpiredReset: false,
        };
      }
    }

    const freshProfile = buildDefaultProfileFromUser(user);
    const freshLeaderboard = sanitizeLeaderboardEntry(freshProfile);

    const batch = writeBatch(db);
    batch.set(playerRef, {
      ...freshProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(leaderboardRef, {
      ...freshLeaderboard,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      profile: freshProfile,
      isFirstLogin: !wasExpiredReset,
      wasRestored: false,
      wasExpiredReset,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, playerPath);
  }
}

export async function savePlayerProgress(profile: PlayerProfile): Promise<void> {
  const cleanProfile = sanitizePlayerProfileForWrite(profile);
  const cleanLeaderboard = sanitizeLeaderboardEntry(cleanProfile);
  const playerPath = `players/${cleanProfile.uid}`;

  const playerRef = doc(db, 'players', cleanProfile.uid);
  const leaderboardRef = doc(db, 'leaderboard', cleanProfile.uid);

  try {
    const batch = writeBatch(db);
    batch.update(playerRef, {
      displayName: cleanProfile.displayName,
      photoURL: cleanProfile.photoURL,
      iqLevel: cleanProfile.iqLevel,
      points: cleanProfile.points,
      totalAnswered: cleanProfile.totalAnswered,
      easyCorrect: cleanProfile.easyCorrect,
      normalCorrect: cleanProfile.normalCorrect,
      hardCorrect: cleanProfile.hardCorrect,
      easyProgress: cleanProfile.easyProgress,
      normalProgress: cleanProfile.normalProgress,
      hardProgress: cleanProfile.hardProgress,
      currentStreak: cleanProfile.currentStreak,
      bestStreak: cleanProfile.bestStreak,
      answeredIds: cleanProfile.answeredIds,
      scheduledDeletionAt: 0,
      updatedAt: serverTimestamp(),
    });
    batch.set(leaderboardRef, {
      uid: cleanLeaderboard.uid,
      displayName: cleanLeaderboard.displayName,
      photoURL: cleanLeaderboard.photoURL,
      iqLevel: cleanLeaderboard.iqLevel,
      points: cleanLeaderboard.points,
      totalAnswered: cleanLeaderboard.totalAnswered,
      hardCorrect: cleanLeaderboard.hardCorrect,
      bestStreak: cleanLeaderboard.bestStreak,
      rankTitle: cleanLeaderboard.rankTitle,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, playerPath);
  }
}

export async function scheduleAccountDeletion(uid: string): Promise<number> {
  const deadlineMs = computeDeletionDeadlineMs(Date.now());
  const playerPath = `players/${uid}`;
  const playerRef = doc(db, 'players', uid);
  const leaderboardRef = doc(db, 'leaderboard', uid);

  try {
    const batch = writeBatch(db);
    batch.update(playerRef, {
      scheduledDeletionAt: deadlineMs,
      updatedAt: serverTimestamp(),
    });
    batch.delete(leaderboardRef);
    await batch.commit();
    return deadlineMs;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, playerPath);
  }
}

export function subscribeToLeaderboard(
  onData: (entries: LeaderboardEntry[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const leaderboardCol = collection(db, 'leaderboard');
  // Matches `allow list: if isEmailVerified() && resource.data.iqLevel >= 70;`
  const q = query(
    leaderboardCol,
    where('iqLevel', '>=', 70),
    orderBy('iqLevel', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const rows: LeaderboardEntry[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          uid: typeof d.uid === 'string' ? d.uid : docSnap.id,
          displayName: typeof d.displayName === 'string' ? d.displayName : 'Crafter',
          photoURL: typeof d.photoURL === 'string' ? d.photoURL : '',
          iqLevel: typeof d.iqLevel === 'number' ? d.iqLevel : BASE_IQ,
          points: typeof d.points === 'number' ? d.points : 0,
          totalAnswered: typeof d.totalAnswered === 'number' ? d.totalAnswered : 0,
          hardCorrect: typeof d.hardCorrect === 'number' ? d.hardCorrect : 0,
          bestStreak: typeof d.bestStreak === 'number' ? d.bestStreak : 0,
          rankTitle:
            typeof d.rankTitle === 'string'
              ? d.rankTitle
              : getIqRankTitle(typeof d.iqLevel === 'number' ? d.iqLevel : BASE_IQ),
        };
      });
      onData(rows);
    },
    (error) => {
      console.error('Leaderboard subscription error:', error);
      onError(new Error('Live leaderboard temporarily unavailable.'));
    }
  );
}

// Deterministic demo profile and seed leaderboard used strictly when ?autostart=1 is active
export function getDemoSeedData(): {
  profile: PlayerProfile;
  leaderboard: LeaderboardEntry[];
} {
  const profile: PlayerProfile = {
    uid: 'demo-player',
    email: 'demo@craftiq.local',
    displayName: 'AlexBuilder',
    photoURL: 'preset:emerald',
    iqLevel: 108,
    points: 6,
    totalAnswered: 8,
    easyCorrect: 2,
    normalCorrect: 4,
    hardCorrect: 0,
    easyProgress: 2,
    normalProgress: 4,
    hardProgress: 0,
    currentStreak: 2,
    bestStreak: 3,
    answeredIds: [],
  };

  const leaderboard: LeaderboardEntry[] = [
    {
      uid: 'seed-mumbo',
      displayName: 'RedstoneArchitect',
      photoURL: 'preset:redstone',
      iqLevel: 186,
      points: 42,
      totalAnswered: 46,
      hardCorrect: 24,
      bestStreak: 14,
      rankTitle: getIqRankTitle(186),
    },
    {
      uid: 'seed-ilango',
      displayName: 'TickRateMaster',
      photoURL: 'preset:command',
      iqLevel: 162,
      points: 31,
      totalAnswered: 37,
      hardCorrect: 15,
      bestStreak: 9,
      rankTitle: getIqRankTitle(162),
    },
    {
      uid: 'seed-survival',
      displayName: 'NetheriteScout',
      photoURL: 'preset:netherite',
      iqLevel: 134,
      points: 19,
      totalAnswered: 24,
      hardCorrect: 5,
      bestStreak: 6,
      rankTitle: getIqRankTitle(134),
    },
    {
      uid: 'demo-player',
      displayName: profile.displayName,
      photoURL: profile.photoURL,
      iqLevel: profile.iqLevel,
      points: profile.points,
      totalAnswered: profile.totalAnswered,
      hardCorrect: profile.hardCorrect,
      bestStreak: profile.bestStreak,
      rankTitle: getIqRankTitle(profile.iqLevel),
    },
    {
      uid: 'seed-rookie',
      displayName: 'DirtHutRookie',
      photoURL: 'preset:creeper',
      iqLevel: 94,
      points: 4,
      totalAnswered: 9,
      hardCorrect: 0,
      bestStreak: 2,
      rankTitle: getIqRankTitle(94),
    },
  ];

  return { profile, leaderboard };
}
