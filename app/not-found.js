import { Shell } from "../components/Shell";
export const metadata = { title: "404" };
export default function NotFound() {
  return <Shell eyebrow="404" title="Page not found." lead="This route does not exist — the scanner does.">
    <section><div className="wrap"><a className="btn" href="/">← Back to VIGILA</a></div></section>
  </Shell>;
}
