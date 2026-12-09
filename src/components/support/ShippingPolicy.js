import { PolicyContact, PolicyIntro, PolicyItem, PolicyList, PolicyPage, PolicySection } from "./PolicyBlocks";

export default function ShippingPolicyContent() {
    return (
        <PolicyPage>
            <PolicyIntro>
                <p>
                    Torque Block is a wholesale motorcycle tyre distributor. We supply genuine, brand-new motorcycle tyres directly to verified tyre shops, garages, workshops, and trade businesses across India.
                </p>
                <p className="text-zinc-400">
                    Every order is packed securely and shipped through trusted transport partners so that tyres reach your shop safely and ready for customer fitting.
                </p>
            </PolicyIntro>
            <PolicySection title="1. Order Dispatch Time">
                <PolicyList>
                    <PolicyItem><strong>Fast Dispatch:</strong> Confirmed trade business orders are packed and handed over to logistics partners within 24 to 48 business hours.</PolicyItem>
                    <PolicyItem><strong>Warehouse Locations:</strong> Tyres are shipped from our main distribution warehouses in Delhi-NCR (Naraina) and Bengaluru (Shanti Nagar) to reach your city quickly.</PolicyItem>
                    <PolicyItem><strong>Cut-Off Times:</strong> Orders placed before 2:00 PM on working days (Monday to Saturday) are prepared immediately. Orders placed on Sundays or public holidays are processed on the next working morning.</PolicyItem>
                    <PolicyItem><strong>Bulk Orders:</strong> Large wholesale orders with multiple tyre sets are bundled securely on pallets and shipped via commercial transport trucks.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="2. Delivery Time Across India">
                <p className="text-zinc-400">
                    Average delivery times after your order leaves our warehouse:
                </p>
                <PolicyList compact>
                    <PolicyItem><strong>Metro Cities (2 to 4 Days):</strong> Delhi-NCR, Mumbai, Bengaluru, Chennai, Hyderabad, Pune, and Kolkata.</PolicyItem>
                    <PolicyItem><strong>Other Cities &amp; Towns (4 to 7 Days):</strong> All state capitals and regional automotive markets.</PolicyItem>
                    <PolicyItem><strong>Remote &amp; Hill Areas (7 to 10 Days):</strong> Depending on road and courier connectivity.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="3. Courier & Transport Partners">
                <p>
                    We work with reliable logistics carriers to ensure fast and safe deliveries:
                </p>
                <PolicyList compact>
                    <PolicyItem><strong>Express Couriers:</strong> Blue Dart, Delhivery, and DTDC for urgent tyre sets and quick shop replenishment.</PolicyItem>
                    <PolicyItem><strong>Heavy Road Freight:</strong> Dedicated cargo transport lines with covered container trucks to protect bulk tyres from rain, sun, and road dirt.</PolicyItem>
                    <PolicyItem><strong>GST E-Way Bill Included:</strong> Every shipment includes a proper government GST E-Way Bill for smooth transit with zero border delays.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="4. Safe & Secure Packaging">
                <p>
                    Motorcycle tyres need proper care during transport to keep their shape and rubber compound fresh:
                </p>
                <PolicyList compact>
                    <PolicyItem><strong>Heavy Plastic Wrap:</strong> Tyres are wrapped in thick protective film to keep out dust, moisture, and road dirt.</PolicyItem>
                    <PolicyItem><strong>Inner Bead Protectors:</strong> Wide rear tyres (like 180/55, 190/55, 200/55) have bead spacers inside to maintain their round shape so they mount easily on rims without air leaks.</PolicyItem>
                    <PolicyItem><strong>Firm Strapping:</strong> Front and rear tyre pairs are tied firmly together with heavy-duty straps for easy unloading at your shop.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="5. Shipping Charges">
                <p>
                    Shipping rates are calculated fairly based on total consignment weight and your shop delivery address.
                </p>
                <p className="text-zinc-400">
                    If your order qualifies for free delivery or special freight discounts, it will be clearly shown on the screen before you make payment.
                </p>
            </PolicySection>
            <PolicySection title="6. Live Order Tracking">
                <p>
                    As soon as the courier picks up your tyres, we generate your tracking number (LR / AWB number) and upload it to your trade portal account under <span className="text-orange-400 font-bold">My Orders</span>.
                </p>
                <p className="text-zinc-400">
                    We also send tracking updates directly to your registered WhatsApp number and email so you always know when your tyres will arrive.
                </p>
            </PolicySection>
            <PolicySection title="7. Checking Tyres Upon Delivery">
                <p>
                    When the delivery vehicle arrives at your workshop:
                </p>
                <PolicyList compact>
                    <PolicyItem><strong>Count the Bundles:</strong> Count the number of tyres received against the delivery paper before signing.</PolicyItem>
                    <PolicyItem><strong>Inspect the Packaging:</strong> Check the outer plastic wrap for any visible cuts, heavy tearing, or crushed beads.</PolicyItem>
                    <PolicyItem><strong>Report Damage Quickly:</strong> If any parcel looks damaged, write &ldquo;Received in Damaged Condition&rdquo; on the driver&rsquo;s delivery receipt and notify our Trade Desk within 24 hours with photos.</PolicyItem>
                </PolicyList>
            </PolicySection>
            <PolicySection title="8. Shop Availability for Delivery">
                <p>
                    Couriers attempt delivery during standard working hours (Monday to Saturday, 10:00 AM to 6:30 PM).
                </p>
                <p className="text-zinc-400">
                    Please ensure someone is available at your shop to inspect and receive the goods. Re-delivery charges may apply if the shop is locked or the contact phone is repeatedly unanswered.
                </p>
            </PolicySection>
            <PolicySection title="9. Transit Insurance Protection">
                <p>
                    All wholesale shipments booked through Torque Block include transit insurance covering loss, road accidents, or major transport damage before delivery.
                </p>
                <p className="text-zinc-400">
                    If any shipment is lost or damaged during transit, our Trade Desk will promptly arrange a replacement or refund for your business.
                </p>
            </PolicySection>
            <PolicySection title="10. Trade Business Support & Help Desk">
                <p className="text-zinc-400">
                    Need help with your shipment, invoice, or delivery status? Contact our dealer team directly:
                </p>
                <PolicyContact>
                    <PolicyItem><strong>Support Timings:</strong> Monday to Saturday, 9:30 AM to 6:30 PM IST.</PolicyItem>
                </PolicyContact>
            </PolicySection>
        </PolicyPage>
    );
}
