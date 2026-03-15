import { LoginResponseDto } from '../dtos/login.response.dto';

export interface LoginResult {
  token: string;
  user: LoginResponseDto;
}
