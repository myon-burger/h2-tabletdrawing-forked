import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.tabletDrawingH2.app",
  appName: "Yeosu Island Expo",
  webDir: "build",
  server: {
    // url: "http://192.168.0.179:3000",
    cleartext: true,
    hostname: "localhost",
    iosScheme: "http",
    androidScheme: "http",
  },
};

export default config;
