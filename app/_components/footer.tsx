import dayjs from "dayjs"
import { Card, CardContent } from "./ui/card"

const Footer = () => (
  <footer>
    <Card className="mt-6">
      <CardContent className="px-5 py-6">
        <p className="text-sm text-muted-foreground">
          © {dayjs().format("YYYY")} Lucas Tattoo. Todos os direitos
          reservados.
        </p>
      </CardContent>
    </Card>
  </footer>
)

export default Footer
