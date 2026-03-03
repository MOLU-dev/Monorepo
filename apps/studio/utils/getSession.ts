// utils/getSession.ts
export async function getSession() {
  const res = await fetch("http://auth.localhost:3001/api/auth/session", {
    credentials: "include",
  });

  if (!res.ok) return null;
  return res.json();
}
    