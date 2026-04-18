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
    // RFC 9106 second recommended option
    memoryCost: 65536, // 64 MiB
    timeCost: 3,
    parallelism: 1, // Node API practical setting
  },
} as const;

// export const PASSWORD_ERRORS = {
//   UNSUPPORTED_HASH_FORMAT: 'Unsupported password hash format',
// };
