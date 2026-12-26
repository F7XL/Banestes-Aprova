import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function respond(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Método não permitido." }, 405);

  try {
    const authorization = req.headers.get("Authorization") ?? "";
    const token = authorization.replace(/^Bearer\\s+/i, "");
    if (!token || token === authorization) return respond({ error: "Não autenticado." }, 401);

    const body = await req.json();
    const username = String(body?.username ?? "").trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9._-]{2,19}$/.test(username)) {
      return respond({ error: "Formato de nome de usuário inválido.", code: "INVALID_USERNAME" }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceRoleKey) {
      return respond({ error: "Serviço de autenticação indisponível." }, 500);
    }

    const authClient = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    const user = authData?.user;
    if (authError || !user) return respond({ error: "Sessão inválida. Entre novamente." }, 401);

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("username")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile) return respond({ error: "Perfil da conta não encontrado." }, 404);
    if (profile.username || user.user_metadata?.username) {
      return respond({ error: "Esta conta já possui um nome de usuário.", code: "USERNAME_ALREADY_SET" }, 409);
    }

    const { data: updatedProfile, error: updateError } = await admin
      .from("profiles")
      .update({ username })
      .eq("id", user.id)
      .is("username", null)
      .select("id")
      .maybeSingle();

    if (updateError) {
      if (updateError.code === "23505" || /unique|duplicate/i.test(updateError.message || "")) {
        return respond({ error: "Este nome de usuário já está em uso.", code: "USERNAME_TAKEN" }, 409);
      }
      return respond({ error: "Não foi possível salvar o nome de usuário." }, 500);
    }
    if (!updatedProfile) {
      return respond({ error: "Esta conta já possui um nome de usuário.", code: "USERNAME_ALREADY_SET" }, 409);
    }

    const { error: metadataError } = await admin.auth.admin.updateUserById(user.id, {
      user_metadata: { ...(user.user_metadata ?? {}), username },
    });

    if (metadataError) {
      await admin.from("profiles").update({ username: null }).eq("id", user.id).eq("username", username);
      return respond({ error: "Não foi possível concluir a atualização da conta." }, 500);
    }

    return respond({ ok: true, username });
  } catch {
    return respond({ error: "Não foi possível processar a solicitação." }, 400);
  }
});
