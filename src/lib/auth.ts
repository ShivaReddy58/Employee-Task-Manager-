import { createServerFn } from "@tanstack/react-start";

export type AuthUser = { id: string; name: string; email: string };

const registerUserFn = createServerFn({ method: "POST" })
  .validator((d: { email: string; pass: string; name: string }) => d)
  .handler(async ({ data }) => {
    const { dbRegisterUser } = await import("./mongodb.server");
    return dbRegisterUser(data.email, data.pass, data.name);
  });

const loginUserFn = createServerFn({ method: "POST" })
  .validator((d: { email: string; pass: string }) => d)
  .handler(async ({ data }) => {
    const { dbLoginUser } = await import("./mongodb.server");
    return dbLoginUser(data.email, data.pass);
  });

export async function signUp(email: string, pass: string, name: string): Promise<AuthUser> {
  return registerUserFn({ data: { email, pass, name } });
}

export async function signIn(email: string, pass: string): Promise<AuthUser> {
  return loginUserFn({ data: { email, pass } });
}

export async function signOut(): Promise<void> {
  // Client-side session clearing is handled in useAuth / hook
}
