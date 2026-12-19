import { serializeJsonLd } from "@/lib/site-metadata";

type JsonLdProps = {
  id: string;
  value: unknown;
};

export function JsonLd({ id, value }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(value) }}
    />
  );
}
