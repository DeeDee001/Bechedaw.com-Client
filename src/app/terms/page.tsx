export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-[#E2DFD5] bg-white p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold text-[#171918]">
          Terms & Marketplace Safety Policy
        </h1>
        <p className="mt-2 text-xs text-[#767B77]">
          Last updated: December 2026
        </p>

        <div className="mt-6 space-y-6 text-sm leading-relaxed text-[#4E534F]">
          <section>
            <h2 className="text-base font-bold text-[#171918]">
              1. Seller Verification & Listing Approval
            </h2>
            <p className="mt-1.5">
              All sellers must complete verification by submitting valid
              business details and identity documentation. Every listing stays
              in a pending state until reviewed and approved by a Bechedaw.com
              administrator.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#171918]">
              2. Accurate Descriptions & Pricing Integrity
            </h2>
            <p className="mt-1.5">
              Sellers must accurately disclose item condition (Brand New, Like
              New, Used, or Refurbished) and any defects. Checkout prices are
              enforced strictly from server database records.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#171918]">
              3. Payments, Delivery & Refunds
            </h2>
            <p className="mt-1.5">
              Online payments are processed through Stripe and verified
              server-side. Buyers confirm delivery in their order dashboard
              after receiving goods. Refund requests for eligible disputed
              orders are handled by platform administrators.
            </p>
          </section>

          <section>
            <h2 className="text-base font-bold text-[#171918]">
              4. Community Reviews & Prohibited Conduct
            </h2>
            <p className="mt-1.5">
              Only verified buyers with delivered orders may leave one review
              per order. Fraudulent listings, duplicate payment attempts,
              harassment, or counterfeit goods result in immediate account
              suspension.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
