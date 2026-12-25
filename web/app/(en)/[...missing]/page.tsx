import { notFound } from "next/navigation";

/** Any address without a page of its own: show this language's "not found" page. */
export default function Missing() {
  notFound();
}
