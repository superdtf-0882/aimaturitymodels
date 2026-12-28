import { marked } from "marked";
import Layout from "../components/Layout";
import { HOME_DEFINITION } from "../lib/seo";
import { PAGE_NAME, bodyHtml } from "../lib/eaokfContent";

// The page that explains the whole architecture (OKF-TOGAF#313). Its words live in
// lib/eaokfContent.js, so the AI-readable digest and the Markdown copy read the same
// source (issue #15); the opening is the home page's definition.
export default function Architecture() {
  return (
    <Layout
      title={PAGE_NAME}
      crumb={<><a href="https://davidfacer.com">davidfacer.com</a> / aimaturitymodels.com / {PAGE_NAME}</>}
    >
      <h1>{PAGE_NAME}</h1>
      <p className="dek">{HOME_DEFINITION}</p>
      <div className="dd-body architecture-body" dangerouslySetInnerHTML={{ __html: bodyHtml((md) => marked.parse(md)) }} />
    </Layout>
  );
}
