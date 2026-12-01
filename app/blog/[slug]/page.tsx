import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { getAllPosts, getPost } from "@/lib/blog";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Image from "next/image";
import { ArrowLeft, Phone, MessageCircle } from "lucide-react";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://alwahaatechnical.com";

export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = getPost(params.slug);
  if (!post) return {};
  return {
    // layout.tsx title template appends "| Alwahaa Technical Services"
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: `${siteUrl}/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      url: `${siteUrl}/blog/${post.slug}`,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      images: post.coverImage
        ? [{ url: `${siteUrl}${post.coverImage}`, alt: post.imageAlt ?? post.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: post.coverImage ? [`${siteUrl}${post.coverImage}`] : undefined,
    },
  };
}

const mdxComponents = {
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2 className="headline mt-12 text-2xl text-ink" {...props} />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className="headline mt-8 text-xl text-ink" {...props} />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mt-5 text-ink-soft leading-relaxed" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="mt-5 space-y-2 pl-5 list-disc text-ink-soft" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="mt-5 space-y-2 pl-5 list-decimal text-ink-soft" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-relaxed" {...props} />
  ),
  table: (props: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="mt-8 overflow-x-auto rounded-2xl border border-black/5 shadow-sm">
      <table className="w-full text-sm border-collapse" {...props} />
    </div>
  ),
  thead: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <thead className="bg-brand-blue text-white" {...props} />
  ),
  th: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
    <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider whitespace-nowrap first:rounded-tl-2xl last:rounded-tr-2xl" {...props} />
  ),
  tbody: (props: React.HTMLAttributes<HTMLTableSectionElement>) => (
    <tbody className="[&>tr:nth-child(even)]:bg-slate-50 [&>tr]:border-t [&>tr]:border-black/5 [&>tr:hover]:bg-brand-blue/5" {...props} />
  ),
  td: (props: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td className="px-5 py-3.5 text-ink-soft" {...props} />
  ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-semibold text-ink" {...props} />
  ),
  blockquote: (props: React.HTMLAttributes<HTMLElement>) => (
    <blockquote
      className="mt-6 border-l-4 border-brand-blue pl-6 italic text-ink-soft"
      {...props}
    />
  ),
};

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();

  const postUrl = `${siteUrl}/blog/${post.slug}`;
  const isSalesPost = !["Newsroom", "Company"].includes(post.category);
  const related = getAllPosts()
    .filter((p) => p.slug !== post.slug && !["Newsroom", "Company"].includes(p.category))
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${postUrl}#article`,
    headline: post.title,
    description: post.summary ?? post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    ...(post.coverImage && { image: [`${siteUrl}${post.coverImage}`] }),
    ...(post.keywords && { keywords: post.keywords.join(", ") }),
    articleSection: post.category,
    inLanguage: "en-AE",
    author: {
      "@type": "Organization",
      name: "Alwahaa Technical Services LLC",
      url: siteUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Alwahaa Technical Services LLC",
      logo: { "@type": "ImageObject", url: `${siteUrl}/images/logo.png` },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", ".quick-answer"] },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: postUrl },
    ],
  };

  const faqLd = post.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  return (
    <>
      {[jsonLd, breadcrumbLd, faqLd].filter(Boolean).map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}
      <Navbar />
      <main className="min-h-screen bg-white pt-24 pb-24">
        <div className="mx-auto max-w-3xl px-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm text-mute hover:text-brand-blue transition mb-10"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Blog
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-mute">
            <span className="rounded-full bg-brand-blue/10 px-3 py-1 text-brand-blue">
              {post.category}
            </span>
            <time dateTime={post.date}>{post.date}</time>
            {post.updated && post.updated !== post.date && (
              <span>
                Updated <time dateTime={post.updated}>{post.updated}</time>
              </span>
            )}
            <span>{post.readTime}</span>
          </div>

          <h1 className="headline mt-6 text-3xl text-ink md:text-4xl leading-tight">
            {post.title}
          </h1>
          <p className="mt-4 text-lg text-ink-soft">{post.description}</p>

          <div className="mt-4 text-xs text-mute">
            By <span className="font-semibold text-ink">Alwahaa Technical Services LLC</span> · Dubai, UAE
          </div>

          {post.coverImage && (
            <div className="mt-10 overflow-hidden rounded-3xl bg-surface-2">
              <Image
                src={post.coverImage}
                alt={post.imageAlt ?? `${post.title} | Alwahaa Technical Services Dubai`}
                width={1600}
                height={1200}
                sizes="(max-width: 768px) 100vw, 768px"
                className="h-auto w-full"
                priority
              />
            </div>
          )}

          {post.summary && (
            <aside className="quick-answer mt-10 rounded-2xl border-l-4 border-brand-blue bg-brand-blue/5 p-6">
              <div className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-brand-blue">
                Quick Answer
              </div>
              <p className="mt-2 leading-relaxed text-ink">{post.summary}</p>
            </aside>
          )}

          <article className="mt-10">
            <MDXRemote
              source={post.content}
              components={mdxComponents}
              options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
            />
          </article>

          {post.faqs && post.faqs.length > 0 && (
            <section className="mt-16">
              <h2 className="headline text-2xl text-ink">Frequently Asked Questions</h2>
              <div className="mt-6 divide-y divide-black/5 rounded-2xl border border-black/5">
                {post.faqs.map((f) => (
                  <div key={f.q} className="p-6">
                    <h3 className="font-semibold text-ink">{f.q}</h3>
                    <p className="mt-2 leading-relaxed text-ink-soft">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {related.length > 0 && (
            <section className="mt-16">
              <h2 className="headline text-2xl text-ink">Related Guides</h2>
              <ul className="mt-6 space-y-3">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/blog/${r.slug}`}
                      className="block rounded-2xl border border-black/5 p-5 transition hover:border-brand-blue hover:bg-brand-blue/5"
                    >
                      <div className="font-semibold text-ink">{r.title}</div>
                      <div className="mt-1 line-clamp-2 text-sm text-ink-soft">{r.description}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* CTA — sales prompt only on guide posts, not newsroom/company pieces */}
          {isSalesPost && (
          <div className="mt-16 rounded-3xl bg-surface-2 p-8 text-center">
            <h2 className="headline text-2xl text-ink">Ready to Build Your Pool?</h2>
            <p className="mt-3 text-ink-soft">
              Get a free quote from Dubai's most experienced pool contractor.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href="https://wa.me/971525652771?text=Hi%20ATS%2C%20I%27d%20like%20a%20quote%20for%20a%20pool."
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shine inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#1ebe5a] hover:shadow-[0_8px_24px_rgba(37,211,102,0.45)]"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp Us
              </a>
              <a
                href="tel:+97142552895"
                className="btn-shine inline-flex items-center gap-2 rounded-full bg-brand-dark px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-brand-blue hover:shadow-[0_8px_24px_rgba(0,170,255,0.45)]"
              >
                <Phone className="h-4 w-4" /> Call Now
              </a>
            </div>
          </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
