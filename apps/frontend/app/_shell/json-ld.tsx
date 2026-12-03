import { serializeJsonLd, type JsonLdGraph } from "@/lib/seo/json-ld";

/** Server-rendered schema.org structured data for the current page. */
export function JsonLd({ graph }: { graph: JsonLdGraph }) {
  return (
    <script
      type="application/ld+json"
      // Serialized with `<` escaped, so page data cannot terminate the script element.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(graph) }}
    />
  );
}
