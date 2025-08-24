import orderModel from "../models/orderModels.js";
import userModel from "../models/userModels.js";
import Stripe from "stripe";
import axios from "axios";
import crypto from 'crypto';
import { eSewaConfig } from "../config/esewaConfig.js";
import { connectIPSConfig } from "../config/connectIPSConfig.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)



const placeOrder = async (req, res) => {
  const frontend_url = "http://localhost:5174";

  try {
    const newOrder = new orderModel({
      userId: req.body.userId,
      items: req.body.items,
      amount: req.body.amount,
      address: req.body.address,
      paymentMethod: req.body.paymentMethod || "stripe"
    });

    await newOrder.save();
    await userModel.findByIdAndUpdate(req.body.userId, { cartData: {} });



    // connect ips
    // Add Connect IPS payment method
    if (req.body.paymentMethod === "connectips") {
      const payload = {
        merchantId: connectIPSConfig.merchantId,
        merchantName: connectIPSConfig.merchantName,
        merchantUrl: connectIPSConfig.merchantUrl,
        orderId: `ORDER_${newOrder._id}`,
        amount: req.body.amount,
        refId: `REF_${newOrder._id}`,
        transactionId: `TXN_${newOrder._id}`,
        transactionDate: new Date().toISOString(),
        returnUrl: connectIPSConfig.getSuccessUrl(newOrder._id, frontend_url),
        cancelUrl: connectIPSConfig.getFailureUrl(newOrder._id, frontend_url),
      };

      // Generate HMAC signature
      const message = `${payload.merchantId},${payload.amount},${payload.transactionId},${payload.transactionDate},${payload.returnUrl}`;
      const signature = crypto.createHmac('sha256', connectIPSConfig.apiSecret)
                            .update(message)
                            .digest('hex');

      payload.signature = signature;

      const paymentUrl = `${connectIPSConfig.baseUrl}/connectipswebgw/api/merchant/transaction`;
      
      console.log('Connect IPS Redirect URL:', `${paymentUrl}?${new URLSearchParams(payload)}`);

      return res.json({
        success: true,
        payment_url: paymentUrl,
        payment_data: payload, // You'll need to POST this data to the payment URL
        payment_method: "connectips",
        redirect_now: true
      });
    }

    //
  

  if (req.body.paymentMethod === "esewa") {

  const testAmount = 10;
  

  const payload = {
  amt: testAmount,
  psc: 0,
  pdc: 0,
  txAmt: 0,
  tAmt: testAmount,
  pid: `TEST_${newOrder._id}`,
  // scd: process.env.ESEWA_MERCHANT_CODE || "EPAYTEST",
  scd: eSewaConfig.merchantId,
  // su: `${frontend_url}/verify?success=true&orderId=${newOrder._id}&paymentMethod=esewa`,
  // fu: `${frontend_url}/verify?success=false&orderId=${newOrder._id}&paymentMethod=esewa`
  su: eSewaConfig.getSuccessUrl(newOrder._id, frontend_url),
  fu: eSewaConfig.getFailureUrl(newOrder._id, frontend_url)
};

 
  // const esewaUrl = 'https://rc-epay.esewa.com.np/epay/main';
 // Use test URL for development
  const esewaUrl = process.env.NODE_ENV === 'production' 
    ? 'https://rc-epay.esewa.com.np/epay/main'
    : 'https://uat.esewa.com.np/epay/main';

  const paymentUrl = `${esewaUrl}?${new URLSearchParams(payload).toString()}`;

  // const paymentUrl = `${eSewaConfig.baseUrl}/epay/main?${new URLSearchParams(payload).toString()}`;

console.log("eSewa Payload:", payload);
console.log("Generated eSewa URL:", paymentUrl);

  return res.json({
    success: true,
    // payment_url: `${esewaUrl}?${new URLSearchParams(payload).toString()}`,
    payment_url: paymentUrl,
    payment_method: "esewa"
  });
   
}

  

//
    else if (req.body.paymentMethod === "khalti") {
      // Khalti payment
      const payload = {
        return_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
        website_url: frontend_url,
        amount: req.body.amount * 100,
        purchase_order_id: newOrder._id,
        purchase_order_name: "Food Order",
        customer_info: {
          name: `${req.body.address.firstName} ${req.body.address.lastName}`,
          email: req.body.address.email,
          phone: req.body.address.phone
        }
      };

      const response = await axios.post(
        "https://a.khalti.com/api/v2/epayment/initiate/",
        payload,
        {
          headers: {
            Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );

      return res.json({
        success: true,
        payment_url: response.data.payment_url
      });
    }

    //
    else if (req.body.paymentMethod === "stripe") {
      const line_items = req.body.items.map((item) => ({
        price_data: {
          currency: "npr",
          product_data: {
            name: item.name
          },
          unit_amount: item.price * 100 * 133
        },
        quantity: item.quantity
      }));

      line_items.push({
        price_data: {
          currency: "npr",
          product_data: {
            name: "Delivery Charges"
          },
          unit_amount: 20 * 100 * 133
        },
        quantity: 1
      });

      const session = await stripe.checkout.sessions.create({
        line_items: line_items,
        mode: 'payment',
        success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
        cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`
      });

      return res.json({
        success: true,
        session_url: session.url
      });
    }
    else {
      // Cash on delivery
      return res.json({
        success: true,
        message: "Order placed successfully"
      });
    }
  } catch (error) {
    console.log(error);
    res.json({
      success: false,
      message: "Error"
    });
  }
};



const verifyOrder = async (req, res) => {
  const { orderId, success, pidx, paymentMethod} =  req.body;
  
  
try {
// connect ips
  // Add Connect IPS verification
    if (paymentMethod === "connectips") {
      if (success === "true") {
        // For successful Connect IPS payments
        await orderModel.findByIdAndUpdate(orderId, {
          payment: true,
          paymentMethod: "connectips",
          status: "Food Processing"
        });
        return res.json({ success: true, message: "Paid via Connect IPS" });
      } else {
        // For failed Connect IPS payments
        await orderModel.findByIdAndDelete(orderId);
        return res.json({ 
          success: false, 
          message: "Connect IPS Payment Failed",
          shouldRedirect: true
        });
      }
    }
//


    if (paymentMethod === "esewa") {
      if (success === "true") {
        // For successful eSewa payments
        await orderModel.findByIdAndUpdate(orderId, {
          payment: true,
          paymentMethod: "esewa",
          status: "Food Processing"
        });
        return res.json({ success: true, message: "Paid via eSewa" });
      } else {
        // For failed eSewa payments
        await orderModel.findByIdAndDelete(orderId);
        return res.json({ 
          success: false, 
          message: "eSewa Payment Failed",
          shouldRedirect: true
        });
      }
    }

    //


    if (success === "true" || pidx) {
      // For Khalti payments, we need to verify with Khalti API first
      if (pidx) {
        const verification = await axios.post(
          "https://a.khalti.com/api/v2/epayment/lookup/",
          { pidx },
          {
            headers: {
              Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
              "Content-Type": "application/json"
            }
          }
        );
        
        if (verification.data.status !== "Completed") {
          return res.json({
            success: false,
            message: "Payment not completed"
          });
        }
      }

      // Update order status
      await orderModel.findByIdAndUpdate(orderId, {
        payment: true,
        status: "Food Processing"
      });
      
      return res.json({
        success: true,
        message: "Paid"
      });
    } else {
      await orderModel.findByIdAndDelete(orderId);
      return res.json({
        success: false,
        message: "Not Paid"
      });
    }
  } catch (error) {
    console.log(error);
    return res.json({
      success: false,
      message: "Error"
    });
  }
};



const userOrders = async(req, res)=> {
    try {
        const orders = await orderModel.find({userId:req.body.userId})
        res.json({
            success: true,
            data:orders
        })

    } catch (error) {
        console.log(error)
        res.json({
            success: false,
            message:"Error"
        })
   }
    
}


// listing orders for admin panel
const listOrders = async (req, res)=>{
    try {
        const orders = await orderModel.find({});
        res.json({
            success:true,
            data:orders
        })
    } catch (error) {
        console.log(error)
         res.json({
            success:false,
            message:"Error"
        })
    }
}

// api for updating order status
const updateStatus = async(req, res)=>{
   try {
    await orderModel.findByIdAndUpdate(req.body.orderId, {status:req.body.status})
    res.json({
        success: true,
        message:"Status Updated"
    })

   } catch (error) {
    console.log(error)
    res.json({
        success: false,
        message: "Error"
    })
   }
}


const khaltiWebhook = async (req, res) => {
  try {
    const token = req.body.token;
    const amount = req.body.amount;
    const orderId = req.body.purchase_order_id;

    // Verify payment with Khalti
    const response = await axios.post(
      "https://a.khalti.com/api/v2/epayment/lookup/",
      { token },
      {
        headers: {
          Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    if (response.data.state.name === "Completed") {
      // Update order status
      await orderModel.findByIdAndUpdate(orderId, {
        payment: true,
        status: "Food Processing"
      });

      return res.status(200).json({
        success: true,
        message: "Payment verified successfully"
      });
    }

    return res.status(400).json({
      success: false,
      message: "Payment verification failed"
    });
  } catch (error) {
    console.error("Khalti webhook error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// const esewaWebhook = async (req, res) => {
//   try {
//     const { amount, transaction_uuid, product_code, status } = req.query;
    
//     if (status === "COMPLETE") {
//       const verification = await axios.post(
//         "https://rc-epay.esewa.com.np/transrec",
//         {
//           amt: amount,
//           rid: transaction_uuid,
//           pid: product_code,
//           scd: process.env.ESEWA_MERCHANT_CODE || "EPAYTEST"
//         }
//       );

//       if (verification.data.response_code === "Success") {
//         await orderModel.findByIdAndUpdate(product_code, {
//           payment: true,
//           paymentMethod: "esewa",
//           status: "Food Processing"
//         });
//         return res.status(200).json({ success: true });
//       }
//     }
    
//     return res.status(400).json({ success: false });
//   } catch (error) {
//     console.error("eSewa webhook error:", error);
//     return res.status(500).json({ success: false });
//   }
// };

const esewaWebhook = async (req, res) => {
  try {
    const { amount, transaction_uuid, product_code, status } = req.query;
    
    if (status === "COMPLETE") {
      const verificationResponse = await axios.post(
        process.env.NODE_ENV === 'production' 
          ? "https://rc-epay.esewa.com.np/api/epay/transaction/status"
          : "https://uat.esewa.com.np/api/epay/transaction/status",
        {
          amt: amount,
          rid: transaction_uuid,
          pid: product_code,
          scd: process.env.ESEWA_MERCHANT_CODE || "EPAYTEST"
        }
      );

      if (verificationResponse.data.response_code === "Success") {
        await orderModel.findByIdAndUpdate(product_code.replace("TEST_", ""), {
          payment: true,
          paymentMethod: "esewa",
          status: "Food Processing"
        });
        return res.status(200).json({ success: true });
      }
    }
    
    return res.status(400).json({ success: false });
  } catch (error) {
    console.error("eSewa webhook error:", error);
    return res.status(500).json({ success: false });
  }
};

export {placeOrder, verifyOrder, userOrders, listOrders, updateStatus, khaltiWebhook,
  esewaWebhook
}

