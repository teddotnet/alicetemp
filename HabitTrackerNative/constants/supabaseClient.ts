// ideas from the API and getting started at Supabase

import "react-native-url-polyfill/auto";
import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { createClient } from "@supabase/supabase-js";

function readExtra(key: string): string | undefined {
  const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

  const fromEnv = (process.env as any)?.[key];
  return extra[key] ?? fromEnv;
}

const supabaseUrl = readExtra("SUPABASE_URL") || "";
const supabaseAnonKey = readExtra("SUPABASE_ANON_KEY") || "";

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "[Supabase] Missing config. SUPABASE_URL or SUPABASE_ANON_KEY is empty.\n" +
    `SUPABASE_URL: "${supabaseUrl}"\nSUPABASE_ANON_KEY length: ${supabaseAnonKey?.length ?? 0}`
  );
}

const SecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: 'implicit',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storage: SecureStoreAdapter as any,
  },
});

