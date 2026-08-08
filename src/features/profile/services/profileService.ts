import { DEFAULT_GOALS, DEFAULT_MEAL_TIMES, type UserProfile } from '@/types/domain'

const PROFILE_ID = 'me'

/** A sensible, fully-formed profile to fall back to before onboarding has run. */
export function buildDefaultProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  const now = new Date().toISOString()
  return {
    id: PROFILE_ID,
    name: 'You',
    units: 'metric',
    gender: 'unspecified',
    activityLevel: 'moderate',
    theme: 'dark',
    goals: { ...DEFAULT_GOALS },
    mealTimes: { ...DEFAULT_MEAL_TIMES },
    currency: 'INR',
    createdAt: now,
    onboardedAt: null,
    ...overrides,
  }
}

export function withUpdatedGoals(profile: UserProfile | null, goals: UserProfile['goals']): UserProfile {
  return profile ? { ...profile, goals } : buildDefaultProfile({ goals })
}
