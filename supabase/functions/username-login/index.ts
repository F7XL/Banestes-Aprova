import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeadersFor, originIsRejected } from "../_shared/edge-cors.mjs";
import {
  INVALID_CREDENTIALS_ERROR,
  USERNAME_PATTERN,
  clientIpFromHeaders,
  hashLoginIp,
} from "../_shared/username-login-guard.mjs";

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  origin: string | null,
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeadersFor(origin), "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  if (originIsRejected(origin)) {
    return jsonResponse({ error: "origin_not_allowed" }, 403, origin);
  }
  if (req.method === "OPTIONS") {
    return new Response("ok", { status: 204, headers: corsHeadersFor(origin) });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Método não permitido." }, 405, origin);
  }

  try {
    const body = await req.json();
    const username = String(body?.username ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    if (!USERNAME_PATTERN.test(username) || !password || password.length > 256) {
      return jsonResponse({ error: INVALID_CREDENTIALS_ERROR }, 400, origin);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return jsonResponse({ error: "Serviço de autenticação indisponível." }, 500, origin);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const ipHash = await hashLoginIp(clientIpFromHeaders(req.headers), serviceRoleKey);
    const { data: rateLimit, error: rateLimitError } = await adminClient.rpc(
      "consume_username_login_attempt",
      { p_username: username, p_ip_hash: ipHash },
    );
    if (rateLimitError) {
      return jsonResponse({ error: "Serviço de autenticação indisponível." }, 503, origin);
    }
    if (!rateLimit?.allowed) {
      return jsonResponse({ error: INVALID_CREDENTIALS_ERROR }, 429, origin);
    }

    const { data: profile, error: lookupError } = await adminClient
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();

    if (lookupError || !profile?.id) {
      return jsonResponse({ error: INVALID_CREDENTIALS_ERROR }, 401, origin);
    }

    const { data: authUser, error: userError } = await adminClient.auth.admin.getUserById(profile.id);
    const email = authUser?.user?.email;
    if (userError || !email) {
      return jsonResponse({ error: INVALID_CREDENTIALS_ERROR }, 401, origin);
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await authClient.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      return jsonResponse({ error: INVALID_CREDENTIALS_ERROR }, 401, origin);
    }

    await adminClient.rpc("reset_username_login_attempts", { p_username: username });

    return jsonResponse({
      session: {
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      },
    }, 200, origin);
  } catch {
    return jsonResponse({ error: "Não foi possível processar a solicitação." }, 400, origin);
  }
});
