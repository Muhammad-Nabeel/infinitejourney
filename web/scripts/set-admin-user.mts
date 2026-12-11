/*
 * Adds an admin account to the Supabase users table (supabase/schema.sql), or changes its password.
 * The password is typed at a hidden prompt and stored only as a scrypt hash: it never goes in env, code or
 * shell history.
 *
 *   SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… \
 *     node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/set-admin-user.mts <username>
 *
 * Local Docker database: SUPABASE_URL=http://127.0.0.1:54321 and the key from docker/local-supabase.env.
 * Local users are copied to live by scripts/push-db-to-live.sh. The password can also be piped in on stdin.
 */
import { hashPassword } from "../src/lib/password.ts";

const username = process.argv[2]?.trim();
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!username || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Usage: SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/set-admin-user.mts <username>");
  process.exit(1);
}

/** Reads one line from the terminal without showing it. */
function askHidden(prompt: string): Promise<string> {
  const { stdin, stdout } = process;
  stdout.write(prompt);
  stdin.setRawMode(true);
  stdin.setEncoding("utf8");
  stdin.resume();
  return new Promise((resolve) => {
    let value = "";
    const done = () => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write("\n");
    };
    const onData = (chunk: string) => {
      for (const c of chunk) {
        if (c === "\r" || c === "\n") return (done(), resolve(value));
        if (c === "\u0003") return (done(), process.exit(130)); // Ctrl+C
        value = c === "\u007f" || c === "\b" ? value.slice(0, -1) : value + c;
      }
    };
    stdin.on("data", onData);
  });
}

/** First line of piped stdin, for use from other scripts. */
async function readPiped() {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data.split(/\r?\n/)[0];
}

let password: string;
if (process.stdin.isTTY) {
  password = await askHidden(`Password for "${username}": `);
  if (password !== (await askHidden("Same password again: "))) {
    console.error("The two passwords differ. Nothing was saved.");
    process.exit(1);
  }
} else {
  password = await readPiped();
}
if (!password) {
  console.error("Empty password. Nothing was saved.");
  process.exit(1);
}

const res = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/users?on_conflict=username`, {
  method: "POST",
  headers: {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "resolution=merge-duplicates,return=representation",
  },
  body: JSON.stringify({
    username,
    password_hash: await hashPassword(password),
    role: "admin",
    updated_at: new Date().toISOString(),
  }),
});
if (!res.ok) {
  console.error(`Supabase ${res.status}: ${await res.text()}`);
  process.exit(1);
}
const [user] = (await res.json()) as { username: string; role: string; created_at: string }[];
console.log(`Saved user "${user.username}" with role ${user.role} (created ${user.created_at}).`);
