import type { AuthUser } from '@/types/auth';
import type { UserProfileDTO } from '../types';

export function profileToAuthUser(profile: UserProfileDTO): AuthUser {
  return {
    id: String(profile.userId),
    email: profile.email,
    name: profile.fullName,
    studentId: profile.studentCode,
    school: profile.universityName ?? '',
    avatarUrl: profile.avatar || undefined,
    avatarInitial: profile.fullName.charAt(0).toUpperCase(),
    reputationRating: profile.trustScore ?? 0,
    role: profile.role === 'ADMIN' ? 'ADMIN' : 'STUDENT',
  };
}
