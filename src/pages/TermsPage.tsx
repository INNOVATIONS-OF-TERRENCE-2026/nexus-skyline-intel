import { Layout } from "@/components/Layout";

const TermsPage = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <h1 className="text-3xl md:text-4xl font-bold mb-8">Terms of Service</h1>
        
        <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
          <p className="text-lg">
            Last updated: {new Date().toLocaleDateString()}
          </p>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing Nexus Realty Intelligence, you agree to be bound by
              these Terms of Service and all applicable laws and regulations.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              2. Service Description
            </h2>
            <p>
              Nexus Realty Intelligence provides real estate market intelligence,
              parcel data, and AI-powered analytics for the state of Texas.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              3. Data Accuracy
            </h2>
            <p>
              While we strive for accuracy, property data is sourced from public
              records and may contain errors. Users should verify critical
              information independently.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              4. Prohibited Uses
            </h2>
            <p>
              Users may not use the service for unlawful purposes, to violate
              others' rights, or to attempt to gain unauthorized access to our
              systems.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
              5. Limitation of Liability
            </h2>
            <p>
              Nexus Realty Intelligence shall not be liable for any indirect,
              incidental, or consequential damages arising from use of the
              service.
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default TermsPage;
