/**
 * Password Strength Validation
 * Implements NIST password guidelines and common password checking
 */

export interface PasswordStrength {
  score: number; // 0-4 (very weak to very strong)
  feedback: string;
  checks: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    special: boolean;
  };
  isCommon: boolean;
}

// Common passwords list (top 100 most common passwords)
const COMMON_PASSWORDS = new Set([
  '123456', 'password', '12345678', 'qwerty', '123456789', '12345', '1234', '111111',
  '1234567', 'dragon', '123123', 'baseball', 'iloveyou', 'trustno1', '1234567890',
  'sunshine', 'master', 'welcome', 'shadow', 'ashley', 'football', 'jesus', 'michael',
  'ninja', 'mustang', 'password1', '123123123', 'abc123', 'letmein', 'monkey', '654321',
  'charlie', 'aa123456', 'donald', 'password123', 'qwerty123', 'zxcvbnm', 'trustno2',
  'freedom', 'whatever', '123321', 'pass123', 'bailey', 'solo', '121212', 'lovely',
  'admin', '1234qwer', 'passw0rd', 'princess', 'starwars', 'summer', 'computer',
]);

/**
 * Calculate password strength
 */
export function calculatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    numbers: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  // Check if password is in common passwords list
  const isCommon = COMMON_PASSWORDS.has(password.toLowerCase());
  if (isCommon) {
    return {
      score: 0,
      feedback: 'This password is too common. Please choose a more unique password.',
      checks,
      isCommon: true,
    };
  }

  // Calculate score based on checks
  let score = 0;
  const passedChecks = Object.values(checks).filter(Boolean).length;

  if (!checks.length || passedChecks < 3) {
    score = 0; // Very weak
  } else if (passedChecks === 3) {
    score = 1; // Weak
  } else if (passedChecks === 4) {
    score = 2; // Medium
  } else if (passedChecks === 5 && password.length < 12) {
    score = 3; // Strong
  } else if (passedChecks === 5 && password.length >= 12) {
    score = 4; // Very strong
  }

  const feedbackMap: Record<number, string> = {
    0: 'Very weak - Add more character types',
    1: 'Weak - Add more character types',
    2: 'Medium - Consider adding more characters',
    3: 'Strong - Good password',
    4: 'Very strong - Excellent password',
  };

  return {
    score,
    feedback: feedbackMap[score],
    checks,
    isCommon: false,
  };
}

/**
 * Validate password meets minimum requirements
 */
export function validatePasswordRequirements(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    errors.push('This password is too common. Please choose a more unique password.');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Check if password has been compromised (using Have I Been Pwned API)
 * For production, integrate with haveibeenpwned.com API
 */
export async function checkPasswordCompromised(password: string): Promise<boolean> {
  // TODO: Implement Have I Been Pwned API integration
  // For now, just check against common passwords
  return COMMON_PASSWORDS.has(password.toLowerCase());
}
