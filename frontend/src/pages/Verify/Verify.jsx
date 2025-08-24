

import React, { useContext, useEffect } from 'react';
import "./Verify.css";
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StoreContext } from '../../contexts/StoreContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const Verify = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId");
  const pidx = searchParams.get("pidx"); // Khalti parameter
  const paymentMethod = searchParams.get("paymentMethod");

  const { url } = useContext(StoreContext);
  const navigate = useNavigate();



 const verifyPayment = async () => {
    try {

// For eSewa payments
// const paymentMethod = searchParams.get("paymentMethod");

    // if (paymentMethod === "esewa") {
    //   const success = searchParams.get("success") === "true";
    //   const orderId = searchParams.get("orderId");
      
    //   const response = await axios.post(`${url}/api/order/verify`, {
    //     success,
    //     orderId,
    //     paymentMethod
    //   });
      
    //   if (response.data.success) {
    //     toast.success("Payment verified successfully");
    //     navigate("/myorders");
    //     return;
    //   }
    // }

    if (paymentMethod === "esewa") {
        const esewaSuccess = searchParams.get("success") === "true";
        const response = await axios.post(`${url}/api/order/verify`, {
          success: esewaSuccess,
          orderId,
          paymentMethod
        });
        
        if (response.data.success) {
          toast.success("Payment verified successfully");
          navigate("/myorders");
          return;
        }
      }



//

//
// Handle Connect IPS payments
      if (paymentMethod === "connectips") {
        const connectIPSSuccess = searchParams.get("success") === "true";
        const response = await axios.post(`${url}/api/order/verify`, {
          success: connectIPSSuccess,
          orderId,
          paymentMethod
        });
        
        if (response.data.success) {
          toast.success("Connect IPS payment verified successfully");
          navigate("/myorders");
          return;
        } else {
          toast.error("Connect IPS payment verification failed");
          navigate("/");
          return;
        }
      }



//

      const response = await axios.post(`${url}/api/order/verify`, {
        success,
        orderId,
        pidx
      });
      
      if (response.data.success) {
        toast.success("Payment verified successfully");
        navigate("/myorders");
      } else {
        toast.error(response.data.message || "Payment verification failed");
        navigate("/");
      }
    } catch (error) {
      console.error("Verification error:", error);
      toast.error("Error verifying payment");
      navigate("/");
    }
  };

  useEffect(() => {
    if (orderId) {
      verifyPayment();
    } else {
      navigate("/");
    }
  }, [orderId]);

  return (
    <div className='verify'>
      <div className='spinner'></div>
    </div>
  );
};

export default Verify;




