import { HeaderUser } from '../ui/header';

export interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToRegister?: () => void;
  onForgotPassword?: () => void;
  onLoginSuccess?: (user: HeaderUser) => void;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  studentId?: string;
  school: string;
  reputationRating: number;
  avatarInitial: string;
  avatarUrl?: string;
  role: 'STUDENT' | 'ADMIN';
}

export interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: AuthUser, token?: string) => void;
  logout: () => void;
}
