/**
 * Adversarial payload test matrix for AFTER HOUR Firestore Security Rules.
 * Covers the 12 "Dirty Dozen" invariants documented in security_spec.md.
 */
export const DIRTY_DOZEN_CASES = [
  { name: 'Ghost field on order create', path: 'orders/ord-1', expected: 'PERMISSION_DENIED' },
  { name: 'Fake terminal status on order create', path: 'orders/ord-2', expected: 'PERMISSION_DENIED' },
  { name: 'Client timestamp forgery on order create', path: 'orders/ord-3', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized document ID poisoning', path: `orders/${'A'.repeat(200)}`, expected: 'PERMISSION_DENIED' },
  { name: 'Unbounded order items array (>30)', path: 'orders/ord-5', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated guest updating order status', path: 'orders/ord-6', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email spoofing Owner admin check', path: 'orders', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated blanket list on orders', path: 'orders', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated PII read on order_contacts', path: 'order_contacts/ord-1', expected: 'PERMISSION_DENIED' },
  { name: 'Orphaned contact write without parent order batch', path: 'order_contacts/ord-orphan', expected: 'PERMISSION_DENIED' },
  { name: 'Self-assigned admin escalation on admins/{uid}', path: 'admins/attacker-uid', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated read on internal seller_ledger', path: 'seller_ledger/je-1', expected: 'PERMISSION_DENIED' },
];
