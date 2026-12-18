import Link from "next/link";
import { content } from "@/lib/content";

export default function NotFound() {
  const { notFound } = content;
  return (
    <main id="main" className="container-page py-24">
      <h1 className="text-4xl font-extrabold text-navy">{notFound.title}</h1>
      <p className="mt-4 text-lg text-muted">{notFound.body}</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-navy underline underline-offset-4">
        {notFound.link}
      </Link>
    </main>
  );
}
