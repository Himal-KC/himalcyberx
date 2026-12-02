import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HimalCyberX",
    short_name: "HimalCyberX",
    description:
      "Independent cybersecurity news, threat intelligence, tutorials and hands-on cyber labs.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0A16",
    theme_color: "#0B0A16",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
