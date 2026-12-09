import { PolicyContact, PolicyIntro, PolicyItem, PolicyList, PolicyPage, PolicySection } from "./PolicyBlocks";

export default function PrivacyPolicyContent() {
    return (
        <PolicyPage>
            <PolicyIntro>
                <p>
                    Torque Block respects your trade business privacy. We understand that your shop details, purchasing history, and trade margins are private and valuable to your business.
                </p>
                <p className="text-zinc-400"> This policy explains what basic details we collect and how we keep your business information 100% safe and confidential. </p>
            </PolicyIntro>
            <PolicySection title="1. Information We Collect">
                <p> To supply wholesale tyres and issue compliant tax invoices, we collect:</p>
                <PolicyList>
                    <PolicyItem><strong>Business Details:</strong> Your legal shop or company name, GSTIN, PAN, business type (Tyre Shop / Garage / Workshop / Fleet), and registered address.</PolicyItem>
                    <PolicyItem><strong>Contact Details:</strong> Owner or manager name, phone number, WhatsApp dispatch number, billing email, and workshop delivery locations.</PolicyItem>
                    <PolicyItem><strong>Order &amp; Invoice History:</strong> Tyre sizes ordered, quantities, GST tax invoices, and trade credit statements.</PolicyItem>
                    <PolicyItem><strong>Login Security Details:</strong> IP address and login device information to protect your trade account from unauthorized access.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="2. How We Use Your Business Information">
                <PolicyList>
                    <PolicyItem>To process and deliver your tyre orders directly to your workshop.</PolicyItem>
                    <PolicyItem>To generate valid 18% GST tax invoices and E-Way bills for your business.</PolicyItem>
                    <PolicyItem>To manage approved Trade Credit balances and statements.</PolicyItem>
                    <PolicyItem>To send WhatsApp and SMS tracking alerts when your tyres are shipped, or when popular tyre sizes arrive in stock.</PolicyItem>
                    <PolicyItem>To provide quick support when you message or call our Trade Desk.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="3. We Never Sell or Share Your Data">
                <p>
                    Your business privacy is guaranteed with Torque Block:
                </p>
                <PolicyList>
                    <PolicyItem>We will <strong>never sell, rent, or lease</strong> your shop records, order history, or contact details to competing tyre shops or third-party marketing companies.</PolicyItem>
                    <PolicyItem>Your wholesale rates, purchase volumes, and trade terms remain strictly confidential between your business and Torque Block.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="4. Safe & Secure Payments">
                <p>
                    Torque Block does not store sensitive card CVVs, net-banking passwords, or full card numbers on our servers. All digital transactions are processed safely through RBI-authorized payment gateways (like Razorpay) with bank-grade 256-bit SSL encryption.
                </p>
            </PolicySection>
            <PolicySection title="5. Record Keeping for GST Compliance">
                <p>
                    As required by Indian tax laws, commercial purchase records, GST tax invoices, and shipping receipts are stored securely for standard government audit compliance.
                </p>
            </PolicySection>
            <PolicySection title="6. Privacy Support & Help Desk">
                <p className="text-zinc-400">
                    If you have questions about your account data or privacy:
                </p>
                <PolicyContact />
            </PolicySection>
        </PolicyPage>
    );
}
