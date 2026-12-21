/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_PAYMENT_PROVIDER?: string;
  readonly VITE_PAYFAST_MERCHANT_ID?: string;
  readonly VITE_PAYFAST_MERCHANT_KEY?: string;
  readonly VITE_PAYFAST_SANDBOX?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
