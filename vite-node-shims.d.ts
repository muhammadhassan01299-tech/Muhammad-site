declare module "node:fs/promises" {
  export function copyFile(source: string, destination: string): Promise<void>;
}
