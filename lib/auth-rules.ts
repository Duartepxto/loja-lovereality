export const minimumPasswordLength = 12;

export function canManageStore(role: string) {
  return role === "ADMIN" || role === "OWNER";
}
