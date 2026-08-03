import mongoose, {isValidObjectId} from "mongoose"
import {User} from "../models/user.model.js"
import { Subscription } from "../models/subscription.model.js"
import {apiError, ApiError} from "../utils/ApiError.js"
import {apiResponse, ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const toggleSubscription = asyncHandler(async (req, res) => {
    const {channelId} = req.params

    if (req.user?._id?.toString() === channelId.toString()) {
        throw new apiError(400, "You cannot subscribe to your own channel")
    }

    const channel = await User.findById(channelId).select("_id")

    if(!channel){
        throw new apiError(401, "Channel not found")
    }

    const existingSubscription = await Subscription.findOne({
        subscriber: req.user._id,
        channel: channelId
    })

    if (existingSubscription) {
        await existingSubscription.deleteOne()

        return res
            .status(200)
            .json(new apiResponse(200, { subscribed: false }, "Unsubscribed from channel"))
    }

    const subscription = await Subscription.create({
        subscriber: req.user._id,
        channel: channelId
    })

    return res
        .status(201)
        .json(new apiResponse(201, subscription, "Subscribed to channel successfully"))

})

const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const {channelId} = req.params

    if (!isValidObjectId(channelId)) {
        throw new apiError(400, "Invalid channel id")
    }

    const channel = await User.findById(channelId)

    if(!channel){
        throw new apiError(404, "channel ot found")
    }

    const subscribers = await Subscription.find({channel: channelId})
        .populate("subscriber", "username fullname avatar coverImage")

    return res
        .status(200)
        .json(new apiResponse(200, subscribers, "Channel subscribers fetched successfully"))
})

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params

    if (!isValidObjectId(subscriberId)) {
        throw new apiError(400, "Invalid subscriber id")
    }

    const subscriber = await User.findById(subscriberId)

    if(!subscriber){
        throw new apiError(404, "Subscriber ot found")
    }

    const subscribedChannels = await Subscription.find({subscriber: subscriberId})
        .populate("channel", "username fullname avatar coverImage")
    
    return res
    .status(200)
    .json(
        new apiResponse(200, subscribedChannels, "Subscribed channels fetched successfully")
    )
})

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}