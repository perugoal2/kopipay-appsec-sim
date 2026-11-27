// Central config. Values come from env in prod (see k8s manifest),
// defaults are for local dev so new joiners can `npm start` straight away.
module.exports = {
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'kopipay-dev-secret-2023',
  JWT_EXPIRY: process.env.JWT_EXPIRY || '30d',
  // Used by Kaya (AI support assistant) to call admin endpoints
  KAYA_SERVICE_TOKEN: process.env.KAYA_SERVICE_TOKEN || 'kaya-svc-7f3a9c',
  FRAUD_CHECK_MS: 300,
};
