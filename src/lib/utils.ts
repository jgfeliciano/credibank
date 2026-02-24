import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const calculatePasswordStrength = (password: string) => {
  let score = 0;
  if (!password) return { score: 0, feedback: '' };

  // Award points for different criteria
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  const scorePercentage = (score / 6) * 100;
  
  let feedback = '';
  if (score <= 2) {
    feedback = 'Fraca';
  } else if (score <= 4) {
    feedback = 'Média';
  } else {
    feedback = 'Forte';
  }

  return { score: scorePercentage, feedback };
};
