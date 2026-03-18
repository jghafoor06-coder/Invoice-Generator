export type Role = "admin" | "user";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  photo?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  status: string;
  token: string;
  data: {
    user: User;
  };
}

export interface UsersResponse {
  status: string;
  results: number;
  data: {
    users: User[];
  };
}
