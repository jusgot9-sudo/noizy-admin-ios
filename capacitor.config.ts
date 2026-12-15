import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "store.noizycheat.admin",
  appName: "NOIZY ADMIN",
  webDir: "dist",
  server: {
    // The APK is a native Android shell around the existing admin experience.
    // Keeping the server URL here preserves the existing OAuth session and API
    // cookies while avoiding a second web deployment or a duplicate app.
    url: "https://noizycheat.store/admin2010",
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
