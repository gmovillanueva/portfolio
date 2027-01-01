import { pageHead } from "../seo";
import { createFileRoute } from "@tanstack/react-router";
import Gui from "../Gui";
export const Route = createFileRoute("/gui")({
  head: () => pageHead("/"),
  component: Gui,
});
