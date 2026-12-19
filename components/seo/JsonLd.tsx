type Props = { graph: object[] };

// Renders schema.org structured data. `<` is escaped so content can never
// close the script tag.
const JsonLd = ({ graph }: Props) => (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(
        /</g,
        "\\u003c"
      ),
    }}
  />
);

export default JsonLd;
