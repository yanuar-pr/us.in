export class LoginUserDto {
  id!: string;
  displayName!: string;
}

export class LoginResponseDto {
  accessToken!: string;
  user!: LoginUserDto;
}
