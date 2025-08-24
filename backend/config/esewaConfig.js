// export const eSewaConfig = {
//   merchantId: process.env.ESEWA_MERCHANT_CODE || "EPAYTEST",
//   secretKey: process.env.ESEWA_SECRET || "8gBm/:&EnhH.1/q",
//   // environment: process.env.NODE_ENV === 'production' ? 'live' : 'test',
//   // successUrl: `${window.location.origin}/verify?success=true&paymentMethod=esewa`,
//   // failureUrl: `${window.location.origin}/verify?success=false&paymentMethod=esewa`
//   baseUrl: "https://rc-epay.esewa.com.np",
//   successUrl: (orderId, frontend_url) => 
//   `${frontend_url}/verify?success=true&orderId=${newOrder._id}&paymentMethod=esewa`,
//   failureUrl: (orderId, frontend_url) => 
//   `${frontend_url}/verify?success=false&orderId=${newOrder._id}&paymentMethod=esewa`
// };


// esewaConfig.js (fixed)
export const eSewaConfig = {
  merchantId: process.env.ESEWA_MERCHANT_CODE || "EPAYTEST",
  secretKey: process.env.ESEWA_SECRET || "8gBm/:&EnhH.1/q",
  environment: process.env.NODE_ENV === 'production' ? 'live' : 'test',
  
  // Make these functions that accept parameters
  getSuccessUrl: (frontend_url, orderId) => 
    `${frontend_url}/verify?success=true&orderId=${orderId}&paymentMethod=esewa`,
  getFailureUrl: (frontend_url, orderId) => 
    `${frontend_url}/verify?success=false&orderId=${orderId}&paymentMethod=esewa`
};