export default function manifest() {
  return {
    name: "Sunrise Seeds",
    short_name: "Sunrise",
    start_url: "/en",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })),
  };
}
