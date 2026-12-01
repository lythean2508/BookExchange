import type {
  ReactNode,
  ButtonHTMLAttributes,
  InputHTMLAttributes,
} from 'react';

export interface BrandMarkProps {
  compact?: boolean;
  inverse?: boolean;
}
export interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}
export interface PanelProps {
  children: ReactNode;
  className?: string;
}
export interface AuthShellProps {
  children: ReactNode;
}
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}
