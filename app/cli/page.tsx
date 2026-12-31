import Portfolio from "../Portfolio";
import { load } from "../load";
export const metadata = { title: "willos • William Newton" };
export default async function Page() {
  return <Portfolio data={await load()} initial="cli" />;
}
