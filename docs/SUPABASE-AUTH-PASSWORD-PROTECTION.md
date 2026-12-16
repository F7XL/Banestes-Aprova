# Supabase Auth — leaked password protection

The connected Supabase project currently reports `auth_leaked_password_protection` as a warning.

**Plan requirement:** Supabase's official documentation states that leaked-password protection via HaveIBeenPwned is available on the Pro plan and above. Do not upgrade the project or incur charges without the owner's explicit approval.

For project `kcrkcnnensafhfceudob`, if the project is on Pro or above:

1. Open **Supabase Dashboard → Authentication → Sign In / Providers → Email**.
2. Enable **Prevent use of leaked passwords**.
3. Save the setting.
4. Re-run the project's Security Advisor and verify that `auth_leaked_password_protection` no longer appears.

On the Free plan, this control is unavailable. Keep this warning documented as a plan limitation; do not claim it is fixed. Free-plan hardening alternatives include a minimum password length of at least 8 characters and stronger character requirements, configurable in the same Email provider settings. These alternatives do not replace HIBP checking.

The connected Supabase tools do not expose a safe write operation for Auth project configuration. No Auth setting has been changed by this repository change.
