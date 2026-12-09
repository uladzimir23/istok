const REBUILD_URL = import.meta.env.VITE_REBUILD_URL as string | undefined;

export function hasRebuildUrl() {
  return Boolean(REBUILD_URL);
}

export async function triggerRebuild(): Promise<boolean> {
  if (!REBUILD_URL) return false;
  try {
    const res = await fetch(REBUILD_URL, { method: "POST" });
    return res.ok;
  } catch {
    return false;
  }
}
