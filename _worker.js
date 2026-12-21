// Vibe Coding Studio — Pages Function (advanced mode)
// Auth: email + password (PBKDF2-HMAC-SHA256), session cookie HttpOnly,
// session records in KV (hashed token), users/projects/documents in D1,
// project bundle JSON archived to R2 on save.

const SESSION_TTL = 60 * 60 * 24 * 30; // 30 days
const PBKDF2_ITERATIONS = 100000;
const MAX_BODY = 512 * 1024;

function json(data, status = 200, extraHeaders = {}) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", ...extraHeaders },
  });
}
function fail(status, code, message) {
  return json({ ok: false, error: { code, message } }, status);
}
function b64(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s);
}
function unb64(str) {
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function hex(bytes) {
  return [...new Uint8Array(bytes)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
async function sha256Hex(text) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
}
async function hashPassword(password, saltB64) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: unb64(saltB64),
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256
  );
  return b64(bits);
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function sessionCookie(token, maxAge) {
  return `session=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
async function createSession(env, userId) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const key = `session:${await sha256Hex(token)}`;
  await env.KV.put(key, JSON.stringify({ userId, createdAt: Date.now() }), {
    expirationTtl: SESSION_TTL,
  });
  return token;
}
async function currentUser(request, env) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)session=([0-9a-f]{64})/);
  if (!match) return null;
  const raw = await env.KV.get(`session:${await sha256Hex(match[1])}`);
  if (!raw) return null;
  let userId;
  try {
    userId = JSON.parse(raw).userId;
  } catch {
    return null;
  }
  const user = await env.DB.prepare(
    "SELECT id, email, created_at FROM users WHERE id = ?"
  )
    .bind(userId)
    .first();
  return user || null;
}
async function readJson(request) {
  const len = Number(request.headers.get("Content-Length") || 0);
  if (len > MAX_BODY) throw new Error("too_large");
  const text = await request.text();
  if (text.length > MAX_BODY) throw new Error("too_large");
  return text ? JSON.parse(text) : {};
}
function validEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}
async function rateLimit(env, bucket, limit, windowSeconds) {
  const key = `rl:${bucket}`;
  const current = Number((await env.KV.get(key)) || 0);
  if (current >= limit) return false;
  await env.KV.put(key, String(current + 1), { expirationTtl: windowSeconds });
  return true;
}

async function handleAuth(request, env, pathname) {
  if (pathname === "/api/me" && request.method === "GET") {
    const user = await currentUser(request, env);
    return json({ ok: true, user });
  }
  if (pathname === "/api/auth/logout" && request.method === "POST") {
    const cookie = request.headers.get("Cookie") || "";
    const match = cookie.match(/(?:^|;\s*)session=([0-9a-f]{64})/);
    if (match) await env.KV.delete(`session:${await sha256Hex(match[1])}`);
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie("", 0) });
  }
  if (
    (pathname === "/api/auth/register" || pathname === "/api/auth/login") &&
    request.method === "POST"
  ) {
    let body;
    try {
      body = await readJson(request);
    } catch {
      return fail(400, "bad_request", "Body tidak valid atau terlalu besar.");
    }
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    if (!validEmail(email)) return fail(400, "invalid_email", "Format email tidak valid.");
    if (password.length < 8)
      return fail(400, "weak_password", "Password minimal 8 karakter.");
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (!(await rateLimit(env, `auth:${ip}:${email}`, 10, 900)))
      return fail(429, "rate_limited", "Terlalu banyak percobaan. Coba lagi dalam 15 menit.");

    if (pathname === "/api/auth/register") {
      const existing = await env.DB.prepare("SELECT id FROM users WHERE email = ?")
        .bind(email)
        .first();
      if (existing)
        return fail(409, "email_taken", "Email sudah terdaftar. Silakan login.");
      const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
      const hash = await hashPassword(password, salt);
      const id = crypto.randomUUID();
      await env.DB.prepare(
        "INSERT INTO users (id, email, password_hash, password_salt) VALUES (?, ?, ?, ?)"
      )
        .bind(id, email, hash, salt)
        .run();
      const token = await createSession(env, id);
      return json({ ok: true, user: { id, email } }, 201, {
        "Set-Cookie": sessionCookie(token, SESSION_TTL),
      });
    }

    const user = await env.DB.prepare(
      "SELECT id, email, password_hash, password_salt FROM users WHERE email = ?"
    )
      .bind(email)
      .first();
    // Hash even when the user does not exist, to avoid timing leaks.
    const salt = user ? user.password_salt : b64(new Uint8Array(16));
    const hash = await hashPassword(password, salt);
    if (!user || !timingSafeEqual(hash, user.password_hash))
      return fail(401, "invalid_credentials", "Email atau password salah.");
    const token = await createSession(env, user.id);
    return json({ ok: true, user: { id: user.id, email: user.email } }, 200, {
      "Set-Cookie": sessionCookie(token, SESSION_TTL),
    });
  }
  return null;
}

async function handleProjects(request, env, pathname) {
  const user = await currentUser(request, env);
  if (!user) return fail(401, "unauthorized", "Login dulu untuk mengakses proyek.");

  if (pathname === "/api/projects" && request.method === "GET") {
    const { results } = await env.DB.prepare(
      `SELECT p.id, p.name, p.idea, p.target_user, p.stack, p.design_style,
              p.features, p.created_at, p.updated_at,
              (SELECT COUNT(*) FROM documents d WHERE d.project_id = p.id) AS document_count
       FROM projects p WHERE p.owner_id = ? ORDER BY p.updated_at DESC LIMIT 100`
    )
      .bind(user.id)
      .all();
    return json({ ok: true, projects: results });
  }

  if (pathname === "/api/projects" && request.method === "POST") {
    let body;
    try {
      body = await readJson(request);
    } catch {
      return fail(400, "bad_request", "Body tidak valid atau terlalu besar (maks 512KB).");
    }
    const name = String(body.name || "").trim().slice(0, 120);
    const idea = String(body.idea || "").trim().slice(0, 2000);
    if (!name || !idea) return fail(400, "invalid_project", "Nama dan ide proyek wajib diisi.");
    const documents =
      body.documents && typeof body.documents === "object" ? body.documents : {};
    const filenames = Object.keys(documents).filter((f) =>
      /^[A-Za-z0-9._/-]{1,80}$/.test(f)
    );
    if (filenames.length > 40)
      return fail(400, "too_many_documents", "Maksimal 40 file per proyek.");

    const id = crypto.randomUUID();
    const statements = [
      env.DB.prepare(
        `INSERT INTO projects (id, owner_id, name, idea, target_user, stack, design_style, features)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id,
        user.id,
        name,
        idea,
        String(body.targetUser || "").slice(0, 300),
        String(body.stack || "").slice(0, 80),
        String(body.designStyle || "").slice(0, 160),
        String(body.features || "").slice(0, 4000)
      ),
    ];
    for (const filename of filenames) {
      statements.push(
        env.DB.prepare(
          "INSERT INTO documents (id, project_id, filename, content) VALUES (?, ?, ?, ?)"
        ).bind(
          crypto.randomUUID(),
          id,
          filename,
          String(documents[filename]).slice(0, 100000)
        )
      );
    }
    await env.DB.batch(statements);
    // Archive a JSON bundle to R2 (best-effort; D1 remains the source of truth).
    try {
      await env.FILES.put(
        `projects/${user.id}/${id}/bundle.json`,
        JSON.stringify({ id, name, idea, documents }),
        { httpMetadata: { contentType: "application/json" } }
      );
    } catch {}
    return json({ ok: true, project: { id, name } }, 201);
  }

  const match = pathname.match(/^\/api\/projects\/([0-9a-f-]{36})$/);
  if (match && request.method === "GET") {
    const project = await env.DB.prepare(
      "SELECT * FROM projects WHERE id = ? AND owner_id = ?"
    )
      .bind(match[1], user.id)
      .first();
    if (!project) return fail(404, "not_found", "Proyek tidak ditemukan.");
    const { results } = await env.DB.prepare(
      "SELECT filename, content FROM documents WHERE project_id = ? ORDER BY filename"
    )
      .bind(match[1])
      .all();
    const documents = {};
    for (const row of results) documents[row.filename] = row.content;
    return json({ ok: true, project, documents });
  }
  if (match && request.method === "DELETE") {
    const project = await env.DB.prepare(
      "SELECT id FROM projects WHERE id = ? AND owner_id = ?"
    )
      .bind(match[1], user.id)
      .first();
    if (!project) return fail(404, "not_found", "Proyek tidak ditemukan.");
    await env.DB.batch([
      env.DB.prepare("DELETE FROM documents WHERE project_id = ?").bind(match[1]),
      env.DB.prepare("DELETE FROM projects WHERE id = ? AND owner_id = ?").bind(
        match[1],
        user.id
      ),
    ]);
    try {
      await env.FILES.delete(`projects/${user.id}/${match[1]}/bundle.json`);
    } catch {}
    return json({ ok: true });
  }
  return fail(404, "not_found", "Endpoint tidak ditemukan.");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    try {
      if (pathname === "/api/health") {
        const bindings = {
          DB: Boolean(env.DB),
          FILES: Boolean(env.FILES),
          KV: Boolean(env.KV),
        };
        let projects = null;
        let dbError = null;
        if (env.DB) {
          try {
            const row = await env.DB.prepare(
              "SELECT COUNT(*) AS total FROM projects"
            ).first();
            projects = row ? row.total : 0;
          } catch (err) {
            dbError = String(err && err.message ? err.message : err);
          }
        }
        return json({
          ok: bindings.DB && bindings.FILES && bindings.KV && !dbError,
          service: "vibe-coding-studio",
          bindings,
          projects,
          dbError,
          time: new Date().toISOString(),
        });
      }
      if (pathname.startsWith("/api/auth/") || pathname === "/api/me") {
        const res = await handleAuth(request, env, pathname);
        if (res) return res;
      }
      if (pathname.startsWith("/api/projects")) {
        return await handleProjects(request, env, pathname);
      }
      if (pathname.startsWith("/api/")) {
        return fail(404, "not_found", "Endpoint tidak ditemukan.");
      }
    } catch (err) {
      return fail(500, "server_error", "Terjadi kesalahan di server. Coba lagi.");
    }
    return env.ASSETS.fetch(request);
  },
};
