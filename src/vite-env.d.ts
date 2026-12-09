/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase project URL, injected at build time (GitHub Actions variable SUPABASE_URL). */
  readonly VITE_SUPABASE_URL?: string
  /** Supabase publishable key (sb_publishable_...), safe to ship in the browser. */
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
