import { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "HabitTrackerNative",
  slug: "habit-tracker-native",
  scheme: "habittracker",
  ios: { supportsTablet: true },
  android: {
    adaptiveIcon: { foregroundImage: "./assets/adaptive-icon.png", backgroundColor: "#ffffff" },
  },
  extra: {
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  },
  "plugins": [
    "expo-web-browser"
  ],
};


export default config;

