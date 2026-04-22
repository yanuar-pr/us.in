export class MeResponseDto {
  id!: number;
  username!: string;
  issuedAt?: number; // epoch seconds
  expiresAt?: number; // epoch seconds
}
