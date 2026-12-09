import { Card, CardContent } from "./ui/card"

const Footer = () => {
  return (
    <footer>
      <Card className="mt-6">
        <CardContent className="px-5 py-6">
          <p className="text-sm text-muted-foreground">
            {" "}
            © 2023 Copyright Barber-shop
          </p>
        </CardContent>
      </Card>
    </footer>
  )
}

export default Footer
