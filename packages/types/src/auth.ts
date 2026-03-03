//package/types/src/auth.ts
export interface UserSession {
  user: {
    id: string;
    name: string;
    email: string;
    image?: string;
    role: "viewer" | "creator";
  };
}