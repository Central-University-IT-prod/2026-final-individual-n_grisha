import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("game", "routes/game.tsx"),
  route("final", "routes/final.tsx"),
  route("end", "routes/end.tsx"),
  route("editor", "routes/editor.tsx"),
] satisfies RouteConfig;
