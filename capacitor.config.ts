import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.tabletDrawingH2.app",
  appName: "drawing-app",
  webDir: "build",
  server: {
    hostname: "localhost",
    iosScheme: "http",
    androidScheme: "http",
  },
};

export default config;
