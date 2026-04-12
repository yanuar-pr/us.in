import { LoginResponseDto } from '../dtos/login.response.dto';

export interface LoginResult {
  accessToken: string;
  user: LoginResponseDto;
}
