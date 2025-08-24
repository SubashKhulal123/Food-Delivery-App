
import React, { useContext, useEffect, useState } from 'react';
import './PlaceOrder.css';
import { StoreContext } from '../../contexts/StoreContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {toast} from 'react-toastify';

const PlaceOrder = () => {
  const { getTotalCartAmount, token, food_list, cartItems, url } = useContext(StoreContext);
  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: ""
  });
  const [paymentMethod, setPaymentMethod] = useState("cash"); // Default to Cash on Delivery
  const navigate = useNavigate();

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setData(prev => ({ ...prev, [name]: value }));
  };

  const placeOrder = async (event) => {
    event.preventDefault();

    // Prepare order items
    let orderItems = food_list
      .filter(item => cartItems[item._id] > 0)
      .map(item => ({
        ...item,
        quantity: cartItems[item._id]
      }));

    // Order data
    let orderData = {
      address: data,
      items: orderItems,
      amount: getTotalCartAmount() + 20,
      paymentMethod // Include selected payment method
    };

  


  // khalti
  try {
    const response = await axios.post(
      `${url}/api/order/place`,
      orderData,
      { headers: { token } }
    );
    
    if (response.data.success) {
      if (paymentMethod === "stripe") {
        // Stripe payment
        window.location.replace(response.data.session_url);
      } else if (paymentMethod === "khalti") {
        // Khalti payment
        window.location.replace(response.data.payment_url);
        // esewa
       } else if (paymentMethod === "esewa") {
        // window.location.replace(response.data.payment_url);
        window.location.href = response.data.payment_url;
      //
  } else if (paymentMethod === "connectips") {
        // For Connect IPS, we need to submit a form
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = response.data.payment_url;
        
        // Add all payment data as hidden inputs
        // for (const key in response.data.payment_data) {
        //   const input = document.createElement('input');
        //   input.type = 'hidden';
        //   input.name = key;
        //   input.value = response.data.payment_data[key];
        //   form.appendChild(input);
        // }
        
        // document.body.appendChild(form);
        // form.submit();
        Object.entries(response.data.payment_data).forEach(([key, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = value;
    form.appendChild(input);
  });
  
  document.body.appendChild(form);
  form.submit(); // Immediate redirect
  return; 
      } else {

      //
     
          alert("Order placed successfully! Pay on delivery.");
          navigate("/myorders"); // Redirect to orders page
        
      
      }
    } else {
      toast.error("Failed to place order");
    }
  } catch (error) {
    console.error("Order error:", error);
    toast.error("Error placing order");
  }
};
// 
  useEffect(() => {
    if (!token) {
      navigate("/cart");
    } else if (getTotalCartAmount() === 0) {
      navigate('/cart');
    }
  }, [token, getTotalCartAmount, navigate]);

  return (
    <form onSubmit={placeOrder} className='place-order'>
      <div className='place-order-left'>
        <p className='title'>Delivery Information</p>
        <div className='multi-fields'>
          <input name='firstName' onChange={onChangeHandler} value={data.firstName} type="text" placeholder='First name' required />
          <input name='lastName' onChange={onChangeHandler} value={data.lastName} type="text" placeholder='Last name' required />
        </div>
        <input name='email' onChange={onChangeHandler} value={data.email} type="email" placeholder='Email address' required />
        <input name='street' onChange={onChangeHandler} value={data.street} type="text" placeholder='Street' required />

        <div className='multi-fields'>
          <input name='city' onChange={onChangeHandler} value={data.city} type="text" placeholder='City' required />
          <input name='state' onChange={onChangeHandler} value={data.state} type="text" placeholder='State' required />
        </div>

        <div className='multi-fields'>
          <input name='zipcode' onChange={onChangeHandler} value={data.zipcode} type="text" placeholder='Zip code' required />
          <input name='country' onChange={onChangeHandler} value={data.country} type="text" placeholder='Country' required />
        </div>

        <input name='phone' onChange={onChangeHandler} value={data.phone} type="text" placeholder='Phone' required />
      </div>

      <div className='place-order-right'>
        <div className='cart-total'>
          <h2>Cart Totals</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>Rs{getTotalCartAmount()}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>Rs{getTotalCartAmount() === 0 ? 0 : 20}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>Rs{getTotalCartAmount() === 0 ? 0 : getTotalCartAmount() + 20}</b>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="payment-method">
            <h3>Select Payment Method</h3>
            <div className="payment-options">
              <label>
                <input
                  type="radio"
                  name="payment"
                  value="cash"
                  checked={paymentMethod === "cash"}
                  onChange={() => setPaymentMethod("cash")}
                />
                <span>COD (Cash on Delivery)</span>
              </label>
              <label>
                <input
                  type="radio"
                  name="payment"
                  value="stripe"
                  checked={paymentMethod === "stripe"}
                  onChange={() => setPaymentMethod("stripe")}
                />
                <span>Credit/Debit Card (Stripe)</span>
              </label>

              

              
              {/* Khalti */}
  <label>
    <input
      type="radio"
      name="payment"
      value="khalti"
      checked={paymentMethod === "khalti"}
      onChange={() => setPaymentMethod("khalti")}
    />
    <span>Khalti Wallet</span>
    
  </label>

  {/* esewa */}
<label>
  <input
    type="radio"
    name="payment"
    value="esewa"
    checked={paymentMethod === "esewa"}
    onChange={() => setPaymentMethod("esewa")}
  />
  <span>eSewa Wallet</span>
</label>

{/* mbl banking/connecttips */}

<label>
  <input
    type="radio"
    name="payment"
    value="connectips"
    checked={paymentMethod === "connectips"}
    onChange={() => setPaymentMethod("connectips")}
  />
  <span>Connect IPS/Mobile Banking</span>
</label>

            </div>
          </div>

          <button type='submit' className={`payment-button ${paymentMethod}`}>
            {paymentMethod === "stripe" ? "PAY WITH CARD" :
             paymentMethod === "khalti" ? "PAY WITH KHALTI" :
             paymentMethod === "esewa" ? "PAY WITH ESEWA" :
             paymentMethod === "connectips" ? "PAY WITH CONNECT_IPS" :
             "PLACE ORDER (Cash)"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;

