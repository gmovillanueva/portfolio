import start from "./dist/server/server.js";
import { publicResponse } from "./delivery.mjs";

export default {
  fetch(request, env) {
    return (
      publicResponse(request, env.REDIRECT_GUI === "1") ?? start.fetch(request)
    );
  },
};
