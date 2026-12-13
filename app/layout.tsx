import type { Metadata } from "next"
import { DM_Sans, Manrope } from "next/font/google"
import "./globals.css"
import { Toaster } from "sonner"
import Footer from "./_components/footer"
import AuthProvider from "./_providers/auth"

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-manrope",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-sans",
})

export const metadata: Metadata = {
  title: "Lucas Tattoo",
  description: "Gerencie os agendamentos do Lucas Tattoo",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="pt-BR"
      className={`dark ${manrope.variable} ${dmSans.variable}`}
    >
      <body>
        <AuthProvider>
          <Toaster />

          <div className="flex h-full flex-col">
            <div className="flex-1"> {children}</div>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
