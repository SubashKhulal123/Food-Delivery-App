import express from 'express';
import {esewaWebhook, khaltiWebhook, listOrders, placeOrder, updateStatus, userOrders, verifyOrder } from '../controllers/orderController.js';
import authMiddleware from '../middlewares/auth.js';

const orderRouter = express.Router()


orderRouter.post("/place", authMiddleware, placeOrder)
orderRouter.post("/verify", verifyOrder)
orderRouter.post("/userorders", authMiddleware, userOrders)
orderRouter.get("/list", listOrders)
orderRouter.post("/status", updateStatus)

// khalti
orderRouter.post("/khalti-webhook", khaltiWebhook) 
orderRouter.post("/esewa-webhook", esewaWebhook) 

 
export default orderRouter;