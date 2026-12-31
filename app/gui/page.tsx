import Portfolio from "../Portfolio";
import { load } from "../load";
export default async function Page() {
  return <Portfolio data={await load()} initial="gui" />;
}
