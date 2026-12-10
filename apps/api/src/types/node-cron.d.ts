declare module "node-cron" {
  export function schedule(expression: string, func: () => void): { stop: () => void };
}
