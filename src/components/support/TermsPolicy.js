import { PolicyContact, PolicyIntro, PolicyItem, PolicyList, PolicyPage, PolicySection } from "./PolicyBlocks";

export default function TermsPolicyContent() {
    return (
        <PolicyPage>
            <PolicyIntro>
                <p>
                    These terms explain how buying wholesale motorcycle tyres works on the Torque Block Trade Business Portal. By registering an account and placing orders on this portal, your trade business agrees to these straightforward terms.
                </p>
                <p className="text-zinc-400">
                    This portal is designed exclusively for verified tyre retailers, motorcycle workshops, garages, and commercial fleet owners looking for genuine tyres at direct wholesale prices.
                </p>
            </PolicyIntro>
            <PolicySection title="1. Who Can Buy on the Trade Portal">
                <PolicyList>
                    <PolicyItem><strong>For Trade Businesses Only:</strong> Access to wholesale prices, live stock, and bulk discounts is restricted to verified automotive trade businesses. The portal is not open to retail consumers.</PolicyItem>
                    <PolicyItem><strong>Business Verification:</strong> To activate your trade account, you must provide a valid GST number (GSTIN), business PAN, and shop address proof. Accounts submitting invalid documents will be closed.</PolicyItem>
                    <PolicyItem><strong>Account Security:</strong> Please keep your login credentials safe. Any orders placed under your account will be treated as authorized by your business.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="2. Wholesale Pricing & 18% GST Invoicing">
                <PolicyList>
                    <PolicyItem><strong>Direct Wholesale Rates:</strong> Prices shown on the portal after logging in are wholesale trade business rates, leaving healthy margins for your shop.</PolicyItem>
                    <PolicyItem><strong>Full 18% GST Invoice (ITC):</strong> Every order comes with a proper GST Tax Invoice under HSN 4011 (Rubber Tyres) showing 18% GST and your shop&rsquo;s GSTIN. You can claim 100% Input Tax Credit on all purchases.</PolicyItem>
                    <PolicyItem><strong>Price Updates:</strong> Wholesale tyre rates may adjust periodically based on manufacturer price revisions, raw material costs, and currency changes.</PolicyItem>
                    <PolicyItem><strong>System Errors:</strong> In the rare event of a technical software error displaying an incorrect price, Torque Block reserves the right to cancel the order and issue a full refund.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="3. Workshop Fitting Responsibility">
                <p>
                    While our portal provides tyre specifications, sizes, and bike recommendations:
                </p>
                <PolicyList>
                    <PolicyItem><strong>Mechanic Check Before Fitting:</strong> Your workshop technician must verify rim size, speed/load ratings, and motorcycle swingarm clearances before fitting the tyre onto a customer&rsquo;s bike.</PolicyItem>
                    <PolicyItem><strong>Fitting Exclusions:</strong> Torque Block is not responsible for fitment issues caused by modified swingarms, non-original aftermarket rims, or incorrect workshop fitting techniques.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="4. Payment & Trade Credit Facilities">
                <p>
                    We offer multiple payment options to suit your daily business needs:
                </p>
                <PolicyList>
                    <PolicyItem><strong>Prepaid Orders:</strong> You can pay online using UPI, Net Banking, Debit/Credit Cards, or direct bank transfer (NEFT/RTGS).</PolicyItem>
                    <PolicyItem><strong>Trade Credit Accounts:</strong> Qualified dealers who are approved for trade credit (such as Net 15 or Net 30 days) agree to settle invoices on or before the due date. Delays in payment may pause credit facilities until balances are cleared.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="5. Keeping Wholesale Prices Private">
                <p>
                    Wholesale prices on this portal are special discounted rates meant strictly for registered trade businesses:
                </p>
                <PolicyList>
                    <PolicyItem>Dealers agree not to share, publish, or leak wholesale trade price lists publicly to retail consumers.</PolicyItem>
                    <PolicyItem>Automated software scraping or copying live inventory data from the portal is strictly prohibited.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="6. Trade Business Support & Enquiries">
                <p className="text-zinc-400">
                    Have questions about dealer verification, trade credit limits, or bulk stock orders? Contact our trade desk:
                </p>
                <PolicyContact />
            </PolicySection>
        </PolicyPage>
    );
}
