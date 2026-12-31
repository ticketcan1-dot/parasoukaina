/** Crée le compte administrateur, ou met à jour son mot de passe. Usage : npm run creer-admin (lit .env.local). */
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: cle, ADMIN_EMAIL, ADMIN_PASSWORD: password } = process.env;
const email = ADMIN_EMAIL?.trim().toLowerCase();
if (!url || !cle || !email || !password) {
  console.error("Dans .env.local : NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, ADMIN_EMAIL et ADMIN_PASSWORD.");
  process.exit(1);
}
const { auth } = createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } });
const compte = { password, email_confirm: true, app_metadata: { role: "admin" } };

const { error } = await auth.admin.createUser({ email, ...compte });
if (error?.code === "email_exists") {
  let trouve;
  for (let page = 1; !trouve; page++) {
    const { data, error: echec } = await auth.admin.listUsers({ page, perPage: 200 });
    if (echec) throw echec;
    if (data.users.length === 0) throw new Error("Compte introuvable.");
    trouve = data.users.find((u) => u.email === email);
  }
  const { error: echec } = await auth.admin.updateUserById(trouve.id, compte);
  if (echec) throw echec;
  console.log("Compte administrateur mis à jour.");
} else if (error) throw error;
else console.log("Compte administrateur créé.");
