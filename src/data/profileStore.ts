const PROFILE_SESSION_KEY = 'lifelines_profiles_v1';
const LEGACY_DATABASE_KEY = 'careplan_room_store_v2';
const DEFAULT_PROFILE_ID = 'local-default';

export interface UserProfile {
  id: string;
  name: string;
  avatarDataUrl: string | null;
  createdAt: string;
}

export interface ProfileSession {
  profiles: UserProfile[];
  activeProfileId: string;
}

function isProfile(value: unknown): value is UserProfile {
  if (!value || typeof value !== 'object') return false;
  const profile = value as Partial<UserProfile>;
  return (
    typeof profile.id === 'string' &&
    typeof profile.name === 'string' &&
    (profile.avatarDataUrl === null || typeof profile.avatarDataUrl === 'string') &&
    typeof profile.createdAt === 'string'
  );
}

export function loadProfileSession(): ProfileSession {
  try {
    const stored = window.localStorage.getItem(PROFILE_SESSION_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<ProfileSession>;
      const profiles = Array.isArray(parsed.profiles)
        ? parsed.profiles.filter(isProfile)
        : [];
      if (profiles.length > 0) {
        const activeProfileId = profiles.some(
          (profile) => profile.id === parsed.activeProfileId
        )
          ? parsed.activeProfileId!
          : profiles[0].id;
        return { profiles, activeProfileId };
      }
    }
  } catch (error) {
    console.error('Unable to load local profiles', error);
  }

  const initialSession: ProfileSession = {
    profiles: [
      {
        id: DEFAULT_PROFILE_ID,
        name: 'Life Lines User',
        avatarDataUrl: null,
        createdAt: new Date().toISOString(),
      },
    ],
    activeProfileId: DEFAULT_PROFILE_ID,
  };
  try {
    window.localStorage.setItem(PROFILE_SESSION_KEY, JSON.stringify(initialSession));
  } catch (error) {
    console.error('Unable to initialize the local profile', error);
  }
  return initialSession;
}

export function saveProfileSession(session: ProfileSession): void {
  window.localStorage.setItem(PROFILE_SESSION_KEY, JSON.stringify(session));
}

export function getProfileDatabaseKey(profileId: string): string {
  return profileId === DEFAULT_PROFILE_ID
    ? LEGACY_DATABASE_KEY
    : `${LEGACY_DATABASE_KEY}_profile_${encodeURIComponent(profileId)}`;
}

export function removeProfileDatabase(profileId: string): void {
  window.localStorage.removeItem(getProfileDatabaseKey(profileId));
}

export function createProfile(name: string): UserProfile {
  return {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    name,
    avatarDataUrl: null,
    createdAt: new Date().toISOString(),
  };
}

