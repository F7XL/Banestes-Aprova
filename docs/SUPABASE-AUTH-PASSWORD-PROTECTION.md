# Supabase Auth — leaked password protection

The connected Supabase management tools do not expose the Auth password-security setting for this project. Do not claim it is enabled until the dashboard setting is changed and the Auth security advisor is clean.

For project `kcrkcnnensafhfceudob`:

1. Open **Supabase Dashboard → Authentication → Settings → Password security**.
2. Enable **Leaked password protection** (HaveIBeenPwned).
3. Save the setting.
4. Re-run the project's Security Advisors and verify that `auth_leaked_password_protection` no longer appears.

This setting is separate from database migrations. Enabling it may reject newly chosen passwords that are known to be compromised; existing accounts are not deleted.
