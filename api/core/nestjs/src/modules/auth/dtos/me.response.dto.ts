export class MeResponseDto {
  id!: string;
  username!: string;
  issuedAt?: number; // epoch seconds
  expiresAt?: number; // epoch seconds
}
