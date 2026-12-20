import Home from "./home";
import { certificates } from "./files";
export default async function Page() {
  return <Home files={await certificates()} />;
}
