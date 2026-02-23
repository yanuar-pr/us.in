export const PASSWORD_DEFAULT_ALGORITHM = 'argon2id';

export const PASSWORD_ALGORITHMS = {
  BCRYPT: 'bcrypt',
  ARGON2ID: 'argon2id',
} as const;

export const PASSWORD_HASH_PREFIX = {
  BCRYPT: ['$2a$', '$2b$', '$2y$'],
  ARGON2ID: '$argon2id$',
} as const;

export const PASSWORD_HASH_OPTIONS = {
  bcrypt: {
    saltRounds: 10,
  },
  argon2id: {
    memoryCost: 19456, // ~19 MB
    timeCost: 2,
    parallelism: 1,
  },
} as const;

export const PASSWORD_ERRORS = {
  UNSUPPORTED_HASH_FORMAT: 'Unsupported password hash format',
};
