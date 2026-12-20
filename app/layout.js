import { Gyroscope } from "./effects";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./style.css";
export const metadata = {
  title: "Ashray Shetty — Full Stack Software Engineer",
  description:
    "Software engineering in Bengaluru. Medical imaging, real-time systems and enterprise software.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <Gyroscope />
        {children}
      </body>
    </html>
  );
}
