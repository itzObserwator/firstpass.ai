import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { sitePages, pageByPath } from '@/content/site-pages';
import { ProductPage } from '@/components/pages/product-page';
import { demoForm } from '@/content/demo-form';

type Props = { params: Promise<{ slug: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return sitePages.map((page) => ({ slug: page.path.slice(1).split('/') }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = pageByPath('/' + slug.join('/'));
  return page
    ? {
        title: `${page.kind === 'demo' ? demoForm.title : page.title} — firstpass ai`,
        description: page.kind === 'demo' ? demoForm.description : page.description,
        robots: { index: false, follow: false },
      }
    : {};
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const page = pageByPath('/' + slug.join('/'));
  if (!page) notFound();
  return <ProductPage page={page} />;
}
