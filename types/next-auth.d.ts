import type { DefaultSession } from "next-auth";

type UserRole = "user" | "admin";

declare module "next-auth" {
  interface User {
    role?: UserRole;
  }

  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: UserRole;
    };
  }
}
