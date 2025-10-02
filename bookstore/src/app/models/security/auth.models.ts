import { Result } from '../common/common.models';

export interface LoginRequest {
  userName: string;
  password: string;
}

export interface UserLoginResponse {
  token: string;
  user: UserDetailsResponse;
}

export interface UserDetailsResponse {
  userID: string;
  userName: string;
  email?: string | null;
  phoneNo?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  role?: string | null;
}

export type LoginApiResponse = Result<UserLoginResponse>;
