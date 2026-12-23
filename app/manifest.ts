import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Saber Fácil", short_name: "Saber Fácil", lang: "pt-BR", start_url: "/inicio", display: "standalone",
    background_color: "#f3f7f6", theme_color: "#f3f7f6",
    icons: [{ src: "/icone.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }, { src: "/icone.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }],
  };
}
