// React 19 hoists <title>, <meta> and <link> rendered anywhere into <head>.
const SITE = "https://parakletuspublishing.com.ng";

function SEO({
  title = "Parakletus Publishing | Book publishing in Port Harcourt, Nigeria",
  description = "Editing, cover design, ISBN, printing and marketing for first-time authors, academics and storytellers. A Port Harcourt publishing house that takes books from manuscript to market in 3 to 6 months.",
  keywords = "publishing, book editing, cover design, ISBN Nigeria, African authors, Parakletus, Nigeria writers, manuscript editing, self publishing Port Harcourt, Rivers State",
  path = "/",
  image = "/favicon.jpg",
}) {
  const url = `${SITE}${path}`;
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:type" content="website" />
      <link rel="canonical" href={url} />
    </>
  );
}

export default SEO;
