import type { Blueprint } from '~/types/content'

export const ecommerce: Blueprint = {
  folders: [
    { path: 'src/routes', note: 'paths, and who may call them' },
    { path: 'src/controllers', note: 'read request, send answer' },
    { path: 'src/services', note: 'the rules of the shop' },
    { path: 'src/models/repositories', note: 'database queries' },
    { path: 'src/auth', note: 'API key and tokens' },
    { path: 'test', note: 'tests on a real MongoDB' },
  ],
  nodes: [
    { id: 'caller', title: 'Client', note: 'buyer or shop', row: 0, col: 0, span: 3.6, kind: 'outside' },
    { id: 'key', title: 'API key', note: 'every call', row: 0, col: 4.5, span: 3.1 },
    { id: 'token', title: 'Token', note: 'private calls', row: 0, col: 8.5, span: 3.5 },
    { id: 'checkout', title: 'Checkout', note: 'prices and orders', row: 1, col: 0, span: 7 },
    { id: 'notify', title: 'Notification', note: 'tells the shop', row: 1, col: 8, span: 4 },
    { id: 'stock', title: 'Stock', row: 2, col: 0, span: 3 },
    { id: 'discount', title: 'Discount', row: 2, col: 3, span: 3 },
    { id: 'cart', title: 'Cart', row: 2, col: 6, span: 3 },
    { id: 'order', title: 'Order', row: 2, col: 9, span: 3 },
    { id: 'mongo', title: 'MongoDB', note: 'replica set', row: 3, col: 1.5, span: 9, kind: 'store' },
  ],
  edges: [
    ['caller', 'key'],
    ['key', 'token'],
    ['token', 'checkout'],
    ['checkout', 'stock'],
    ['checkout', 'discount'],
    ['checkout', 'cart'],
    ['checkout', 'order'],
    ['checkout', 'notify'],
    ['stock', 'mongo'],
    ['discount', 'mongo'],
    ['cart', 'mongo'],
    ['order', 'mongo'],
  ],
  groups: [{ label: 'transaction', rows: [2, 2], col: 0, span: 12 }],
  walk: {
    title: 'Placing an order',
    steps: [
      { text: 'Every call shows an API key. Private ones, like checkout, also need an access token.', at: ['caller', 'key', 'token'], file: 'src/auth/checkAuth.js' },
      { text: 'Checkout looks up every price again. The buyer only sends an address and discount codes.', at: ['token', 'checkout'], file: 'src/services/checkout.service.js' },
      { text: 'Checking stock and taking it is a single update, so two buyers never get the same last item.', at: ['checkout', 'stock', 'mongo'], file: 'src/models/repositories/inventory.repo.js' },
      { text: 'Discount, cart and order change in the same transaction. If one of them fails, nothing happened.', at: ['checkout', 'stock', 'discount', 'cart', 'order', 'mongo'], file: 'src/helpers/transaction.js' },
      { text: 'Only then does each shop hear of its order. If that fails, the order still stands.', at: ['checkout', 'notify'], file: 'src/services/notification.service.js' },
    ],
  },
}
