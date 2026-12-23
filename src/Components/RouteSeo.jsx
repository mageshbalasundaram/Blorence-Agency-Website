import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { schemaForPage, seoForPath, siteUrl } from "../seo";

export default function RouteSeo() {
  const { pathname } = useLocation();
  const page = seoForPath(pathname);
  const schema = schemaForPage(page);
  return (
    <Helmet defer={false}>
      <title>{page.title}</title>
      <meta name="robots" content={page.robots} />
      {page.description && <meta name="description" content={page.description} />}
      {page.canonical && <link rel="canonical" href={page.canonical} />}
      {page.canonical && <meta property="og:title" content={page.title} />}
      {page.description && <meta property="og:description" content={page.description} />}
      {page.image && <meta property="og:image" content={siteUrl + page.image} />}
      {page.canonical && <meta property="og:url" content={page.canonical} />}
      {page.canonical && <meta name="twitter:title" content={page.title} />}
      {page.description && <meta name="twitter:description" content={page.description} />}
      {page.image && <meta name="twitter:image" content={siteUrl + page.image} />}
      {schema && <script type="application/ld+json">{JSON.stringify(schema)}</script>}
    </Helmet>
  );
}
