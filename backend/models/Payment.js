import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({

    booking: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
        required: true
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 0
    },

    paymentMethod: {
        type: String,
        enum: ["UPI", "CARD", "NETBANKING", "WALLET"],
        default: "UPI"
    },

    transactionId: {
        type: String,
        default: null
    },

    status: {
        type: String,
        enum: ["PENDING", "SUCCESS", "FAILED", "REFUNDED"],
        default: "PENDING"
    }

}, {
    timestamps: true
});

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;