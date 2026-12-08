import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description: string;
  canonicalPath?: string;
  structuredData?: Record<string, unknown> | null;
}

export function SeoHead({ title, description, canonicalPath = '/', structuredData = null }: SeoHeadProps) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', `${window.location.origin}${canonicalPath}`);

    const ldId = 'movewheels-jsonld';
    const existingScript = document.getElementById(ldId);
    if (existingScript) existingScript.remove();

    const schemaPayload = structuredData || {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Move Wheels',
      url: window.location.origin,
      description,
      areaServed: {
        '@type': 'Country',
        name: 'Pakistan',
      },
    };

    const script = document.createElement('script');
    script.id = ldId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaPayload);
    document.head.appendChild(script);
  }, [title, description, canonicalPath, structuredData]);

  return null;
}
