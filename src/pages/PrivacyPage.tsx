import { Layout } from "@/components/Layout";

const PrivacyPage = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <h1 className="text-3xl md:text-4xl font-bold mb-8">Privacy Policy</h1>
        
        <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
          <p className="text-lg">
            Last updated: {new Date().toLocaleDateString()}
          </p>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              1. Information We Collect
            </h2>
            <p>
              Nexus Realty Intelligence collects information to provide and
              improve our services. This includes account information, usage
              data, and query logs for AI transparency.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              2. How We Use Information
            </h2>
            <p>
              We use collected information to provide real estate intelligence
              services, improve AI accuracy, and maintain audit trails for
              transparency.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              3. Data Sources
            </h2>
            <p>
              Property data is sourced from public county assessor records,
              permit databases, and other publicly available sources. We do not
              use MLS data.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              4. AI Transparency
            </h2>
            <p>
              All AI-powered queries and decisions are logged and auditable.
              Users can request access to their query history and AI reasoning
              logs at any time.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              5. Contact
            </h2>
            <p>
              For privacy inquiries, contact us at privacy@nexusrealty.ai
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default PrivacyPage;
