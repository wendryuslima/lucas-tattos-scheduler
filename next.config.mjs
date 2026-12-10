/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { source: "/cabelo.png", destination: "/hair.png" },
      { source: "/barba.svg", destination: "/beard.svg" },
      { source: "/acabamento.svg", destination: "/finishing.svg" },
      { source: "/massagem.svg", destination: "/massage.svg" },
      { source: "/sobrancelha.svg", destination: "/eyebrow.svg" },
      { source: "/hidratacao.svg", destination: "/hydration.svg" },
      { source: "/tesoura2.jpg", destination: "/scissors2.jpg" },
    ]
  },
  images: {
    remotePatterns: [
      {
        hostname: "utfs.io",
      },
    ],
  },
}

export default nextConfig
