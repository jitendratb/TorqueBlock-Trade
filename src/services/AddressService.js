import { api } from "@/api";
import { ADDRESS_KEYS } from "@/constants/forms";
import { toAddressBody, trimValues } from "@/lib/formHelpers";

// Every field of a trade address as the app uses it (contact details + postal address).
const CONTACT_KEYS = ["businessName", "contactName", "phone", "email", "gstin"];
const TRADE_ADDRESS_KEYS = [...CONTACT_KEYS, ...ADDRESS_KEYS];
// Branch delivery copies use this type so they are never mistaken for the head office address.
const BRANCH_ADDRESS_TYPE = "other";

// Logged-in user's address book: parsing, picking the trade address, saving billing details.
class AddressService {
    // Backend address document → app address.
    static toAddress(doc) {
        if (!doc) return null;
        return {
            id: String(doc._id),
            businessName: doc.billingName || "",
            contactName: doc.fullName || "",
            phone: doc.phone || "",
            email: doc.email || "",
            gstin: doc.billingGst || doc.gst || "",
            ...Object.fromEntries(ADDRESS_KEYS.map((key) => [key, doc[key] || ""])),
        };
    }

    // The saved trade (head office) address, else the retail default as a prefill (id null → saving creates a trade copy).
    static pickTradeAddress(docs = []) {
        const list = (Array.isArray(docs) ? docs : []).filter((doc) => doc?._id);
        const trade = list.find((doc) => doc.billingName && doc.addressType !== BRANCH_ADDRESS_TYPE) || list.find((doc) => doc.billingName);
        if (trade) return AddressService.toAddress(trade);
        const retail = list.find((doc) => doc.isDefault) || list[0];
        return retail ? { ...AddressService.toAddress(retail), id: null } : null;
    }

    // App address → backend address document.
    static toBody(values, addressType = "work") {
        const contact = trimValues(values, CONTACT_KEYS);
        const gstin = contact.gstin.toUpperCase();
        return {
            fullName: contact.contactName,
            phone: contact.phone,
            email: contact.email,
            gst: gstin,
            billingName: contact.businessName,
            billingGst: gstin,
            addressType,
            ...toAddressBody(values),
        };
    }

    // Updates the address when it has an id (falls back to creating one if the update returns nothing).
    static async saveAddress(values, addressId) {
        const body = AddressService.toBody(values);
        if (addressId) {
            const res = await api.put("/address", { ...body, addressId });
            if (res?.data) return AddressService.toAddress(res.data);
        }
        const res = await api.post("/address", body);
        return AddressService.toAddress(res?.data);
    }

    static isSame(values, saved) {
        const a = trimValues(values, TRADE_ADDRESS_KEYS);
        const b = trimValues(saved, TRADE_ADDRESS_KEYS);
        return TRADE_ADDRESS_KEYS.every((key) => a[key] === b[key]);
    }

    // Reuses the saved address when nothing changed, otherwise saves the new details.
    static async ensureTradeAddress(values, saved) {
        if (saved?.id && AddressService.isSame(values, saved)) return saved;
        return AddressService.saveAddress(values, saved?.id);
    }

    // Delivery address for a branch order: reuses an identical saved copy, otherwise saves a new one.
    // Kept apart from the head office address, so ordering for a branch never overwrites it.
    static async ensureBranchAddress(values) {
        const res = await api.get("/address");
        const existing = (Array.isArray(res?.data) ? res.data : [])
            .filter((doc) => doc?._id && doc.addressType === BRANCH_ADDRESS_TYPE)
            .map(AddressService.toAddress)
            .find((saved) => AddressService.isSame(values, saved));
        if (existing) return existing;
        const created = await api.post("/address", AddressService.toBody(values, BRANCH_ADDRESS_TYPE));
        return AddressService.toAddress(created?.data);
    }
}

export default AddressService;
export const { ensureBranchAddress, ensureTradeAddress } = AddressService;
