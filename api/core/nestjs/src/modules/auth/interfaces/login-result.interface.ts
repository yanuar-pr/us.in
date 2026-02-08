import { LoginResponseDto } from '../dto/login.response.dto';

export interface LoginResult {
  token: string;
  user: LoginResponseDto;
}
