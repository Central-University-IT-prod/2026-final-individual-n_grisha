import type { Route } from "./+types/home";
import { Welcome } from "../welcome/welcome";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Your Game!" },
    { name: "description", content: "Yup It's Jeopardy!" },
  ];
}

export default function Home() {
  return <Welcome />;
}
