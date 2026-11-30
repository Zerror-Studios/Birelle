// The Zcom go-live check expects /shipping-returns; it shows the Shipping and Delivery Policy
// (whose metadata keeps /shipping-policy as the canonical address)
export { default, generateMetadata } from "../shipping-policy/page";
