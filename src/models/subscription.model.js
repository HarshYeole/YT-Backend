import mongoose, {Schema} from "mongoose";

const subscriptionSchema = new Schema({
    subscriber:{                                   //the one who is subscribing
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    channel:{                                   //the one to whom a subscriber is subscribing
        type: Schema.Types.ObjectId,
        ref: "User"
    }
},{timestamps: true})


export const Subscription = mongoose.model("Subscription", subscriptionSchema) 
