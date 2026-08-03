import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.model.js"
import {User} from "../models/user.model.js"
import {apiError, ApiError} from "../utils/ApiError.js"
import {apiResponse, ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"


const getAllVideos = asyncHandler(async (req, res) => {
    const { page = 1, limit = 10, query, sortBy, sortType, userId } = req.query
    //TODO: get all videos based on query, sort, pagination
})

const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description} = req.body

    if(!(title?.trim() && description?.trim())){
        throw new apiError(400, "Missing title or description")
    }
    
    const videoLocalPath = req.files?.videoFile?.[0]?.path
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path 

    if(!(videoLocalPath && thumbnailLocalPath)){
        throw new apiError(400, "Video and thumbnail is missing")
    }

    const videoUpload = await uploadOnCloudinary(videoLocalPath)
    const thumbnailUpload = await uploadOnCloudinary(thumbnailLocalPath)

    if (!videoUpload?.url || !thumbnailUpload?.url) {
        throw new apiError(400, "Upload failed")
    }

    const uploadVideoAndThumbnail = await Video.create({
        videofile: videoUpload.url,
        thumbnail: thumbnailUpload.url,
        title,
        description,
        duration: videoUpload.duration || 0,
        owner: req.user?._id
    })

    return res
    .status(201)
    .json(
        new apiResponse(201, uploadVideoAndThumbnail, "Video uploaded successfully")
    )
})

const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const video = await Video.findById(videoId)

    if(!video){
        throw new apiError(401, "Video not found")
    }

    return res
    .status(200)
    .json(
        new apiResponse(200, video, "Video fetched successfully")
    )
    
})

const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const {title, description} = req.body

    if (!isValidObjectId(videoId)) {
        throw new apiError(400, "Invalid video id")
    }

    const video = await Video.findById(videoId)

    if (!video) {
        throw new apiError(404, "Video not found")
    }

    const updateFields = {}

    if (title?.trim()){
        updateFields.title = title
    }

    if(description?.trim()){
        updateFields.title = title``
    }

    const thumbnailLocalPath = req.file?.path

    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath)

    if(!thumbnail){
        throw new apiError(401, "Thumbnail upload failed")
    }

    updateFields.thumbnail = thumbnail.url

    const updatedVideo = await Video.findByIdAndUpdate(
        videoId,
        {$set: updateFields},
        {new: true}
    )

    return res
    .status(200)
    .json(
        new apiResponse(200, updatedVideo, "Video updated successfully")
    )
})

const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params
    const video = await Video.findById(videoId)

    if(!video){
        throw new apiError(401, "Video not found")
    }

    await Video.findByIdAndDelete(videoId)

    return res
    .status(200)
    .json(
        new apiResponse(200, "Video deleted")
    )
})

const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params

    const video = await Video.findById(videoId)

    if(!video){
        throw new apiError(400, "Video not found")
    }

    const isPublished = video.isPublished

    video.isPublished = !video.isPublished
    await video.save()
})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}