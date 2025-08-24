export const connectIPSConfig = {
//   baseUrl: process.env.NODE_ENV === 'production' 
//     ? 'https://connectips.com.np' 
//     : 'https://uat.connectips.com:443',
 baseUrl: 'https://uat.connectips.com:443',
  merchantId: process.env.CONNECT_IPS_MERCHANT_ID || 'TEST_MERCHANT_ID',
  merchantName: process.env.CONNECT_IPS_MERCHANT_NAME  || 'Your Store',
  merchantUrl: process.env.CONNECT_IPS_MERCHANT_URL || 'http://localhost:5174',
  apiKey: process.env.CONNECT_IPS_API_KEY || 'test_api_key',
  apiSecret: process.env.CONNECT_IPS_API_SECRET || 'test_api_secret',
  
  getPaymentUrl: (orderId, amount, frontendUrl) => {
    return `${connectIPSConfig.baseUrl}/connectipswebgw/api/merchant/transaction`;
  },
  
  getSuccessUrl: (orderId, frontendUrl) => {
    return `${frontendUrl}/verify?success=true&orderId=${orderId}&paymentMethod=connectips`;
  },
  
  getFailureUrl: (orderId, frontendUrl) => {
    return `${frontendUrl}/verify?success=false&orderId=${orderId}&paymentMethod=connectips`;
  }
};