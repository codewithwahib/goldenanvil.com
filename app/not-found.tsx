import Link from "next/link";
import "./not-found.css";

export default function NotFound() {
  return (
    <main className="nf">
      <div className="nf-art"><h1>404</h1></div>
      <h2>Looks like you’re lost</h2>
      <p>The page you are looking for is not available.</p>
      <Link href="/" className="btn dark">Go to home</Link>
    </main>
  );
}
