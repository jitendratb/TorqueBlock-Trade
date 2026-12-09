import { PolicyContact, PolicyIntro, PolicyItem, PolicyList, PolicyPage, PolicySection } from "./PolicyBlocks";

export default function ReturnPolicyContent() {
    return (
        <PolicyPage>
            <PolicyIntro>
                <p>
                    At Torque Block, we want our trade business partners to order with complete confidence. Because motorcycle tyres are critical safety parts, we have clear, fair, and simple return rules to protect both your business and your customers.
                </p>
                <p className="text-zinc-400">
                    This policy explains how order cancellations, size replacements, returns, and trade credit refunds work.
                </p>
            </PolicyIntro>
            <PolicySection title="1. Order Cancellation">
                <PolicyList>
                    <PolicyItem><strong>Cancel Before Shipping (Free):</strong> You can cancel your order free of charge at any time before it leaves our warehouse. You will receive a 100% full refund or immediate credit back to your account with zero deduction.</PolicyItem>
                    <PolicyItem><strong>After Dispatch:</strong> Once tyres have been handed over to the courier, the shipment cannot be stopped in transit. If an order is refused at delivery, two-way courier freight and a nominal 5% warehouse restocking fee will be deducted from your refund.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="2. Return & Replacement Conditions (48 Hours)">
                <p className="text-zinc-400">
                    If you need to return or replace a tyre, the following simple rules apply:
                </p>
                <PolicyList>
                    <PolicyItem><strong>48-Hour Time Limit:</strong> Please inform our Trade Desk within 48 hours of delivery at your shop.</PolicyItem>
                    <PolicyItem><strong>Tyres Must Be Unused &amp; Unfitted:</strong> Tyres must be completely brand-new. They must never have been mounted on a wheel rim, bead-seated, lubricated with fitting paste, inflated, or ridden on the road.</PolicyItem>
                    <PolicyItem><strong>Original Labels Intact:</strong> Factory barcode stickers, brand tread labels, and Torque Block shipping tags must be undamaged on the tyre.</PolicyItem>
                    <PolicyItem><strong>Wrong Size Sent by Us:</strong> If we made an error and shipped an incorrect size, compound, or quantity versus your invoice, we will arrange a free reverse pickup and quickly send you the correct tyre at no additional cost.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="3. Items That Cannot Be Returned">
                <p className="text-zinc-400">
                    For safety and factory warranty reasons, the following cannot be returned:
                </p>
                <PolicyList compact>
                    <PolicyItem>Tyres showing any signs of fitting, mounting paste residue, rim lever marks, bead tears, or road dirt.</PolicyItem>
                    <PolicyItem>Track day compounds, racing slicks, or rain tyres exposed to heat cycles or track use.</PolicyItem>
                    <PolicyItem>Special non-stocking tyres imported or arranged on specific dealer request.</PolicyItem>
                    <PolicyItem>Return requests made after 48 hours of confirmed delivery.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="4. Refunds & Trade Credit Settlement">
                <p>
                    Once the returned tyres arrive at our warehouse and pass inspection:
                </p>
                <PolicyList>
                    <PolicyItem><strong>Trade Credit Balance (Fastest):</strong> The refund amount is added straight back to your Trade Credit balance immediately so you can use it for your next tyre purchase.</PolicyItem>
                    <PolicyItem><strong>Bank Account Refund:</strong> If you paid online or by bank transfer, the money will be sent back to your registered business bank account within 3 to 5 working days.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="5. Official Manufacturer Warranty">
                <p>
                    All tyres sold on the trade portal are 100% genuine and come with the official brand manufacturer warranty against manufacturing and structural defects.
                </p>
                <p className="text-zinc-400">
                    Warranty claims are inspected and settled in coordination with the respective brand&rsquo;s technical inspection team. Warranty does not cover normal tread wear, road cuts, accidental punctures, or damage caused by incorrect tyre pressure.
                </p>
            </PolicySection>
            <PolicySection title="6. How to Request a Return">
                <p className="text-zinc-400">
                    Need to return an item or report a dispatch issue? Simply contact our trade team:
                </p>
                <PolicyContact whatsappNote="Share your Order ID and clear photos of the tyre labels" />
            </PolicySection>
        </PolicyPage>
    );
}
