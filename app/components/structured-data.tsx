

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function BlogPostStructuredData({
  title,
  description,
  publishedAt,
  authorName,
  authorUrl,
}: {
  title: string;
  description: string;
  publishedAt?: string;
  authorName: string;
  authorUrl: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    datePublished: publishedAt,
    author: {
      "@type": "Person",
      name: authorName,
      url: authorUrl,
    },
  };
  return <JsonLd data={data} />;
}

export function ProjectStructuredData({
  title,
  description,
  url,
}: {
  title: string;
  description: string;
  url?: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: title,
    description,
    url,
  };
  return <JsonLd data={data} />;
}