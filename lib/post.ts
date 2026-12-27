/** Posts JSON and always answers with either the data or a message people can read. */
export async function post<T extends object = { ok: true }>(url: string, data: object): Promise<T | { error: string }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const json = await res.json().catch(() => null);
    return res.ok && json ? json : { error: json?.error ?? "Something went wrong. Please try again." };
  } catch { return { error: "No connection. Check your internet and try again." }; }
}
