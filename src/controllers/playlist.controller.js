import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.model.js"
import {apiError, ApiError} from "../utils/ApiError.js"
import {apiResponse, ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const createPlaylist = asyncHandler(async (req, res) => {
    const {name, description} = req.body

    if(!(name?.trim() && description?.trim())){
        throw new apiError(401, "Name and desciption required")
    }

    const playlist = await Playlist.create({
        name: name.trim(),
        description: description.trim(),
        owner:req.user._id,
        videos: []
    })

    return res
    .status(200)
    .json(
        new apiResponse(200, playlist, "Playlist created")
    )
})

const getUserPlaylists = asyncHandler(async (req, res) => {
    const {userId} = req.params
    
    if (!isValidObjectId(userId)) {
        throw new apiError(400, "Invalid user id");
    }

    if((userId) !== (req.user._id.toString())){
        throw new apiError(401, "Invalid user ID")
    }

    const playlist = await Playlist.find({owner: userId}).populate("videos")

    return res
    .status(200)
    .json(
        new apiResponse(200, playlist, "Playlist fetched successfully")
    )

})

const getPlaylistById = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    
    if (!isValidObjectId(playlistId)) {
        throw new apiError(400, "Invalid playlist id");
    }

    const playlist = await Playlist.findById(playlistId).populate("videos")

    if(!playlist){
        throw new apiError(401, "Playlist not found")
    }

    return res
    .status(200)
    .json(
        new apiResponse(200, playlist, "Playlist fetched successfully")
    )
})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params

    if(!(isValidObjectId(playlistId) || isValidObjectId(videoId))){
        throw new apiError(400, "Invalid id(s) provided");
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new apiError(400, "Playlist not found");
    }

    const video = await Video.findById(videoId)

    if(!video){
        throw new apiError(400, "Video not found");
    }

    if (playlist.videos.map((v) => v.toString()).includes(videoId)) {
        return res.status(200).json(new apiResponse(200, playlist, "Video already in playlist"));
    }

    playlist.videos.push(videoId)
    await playlist.save()

    const updated = await Playlist.findById(playlistId).populate("videos")

    return res
    .status(200)
    .json(
        new apiResponse(200, updated, "Video added to playlist")
    )
})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params
    
    if(!(isValidObjectId(playlistId) || isValidObjectId(videoId))){
        throw new apiError(400, "Invalid Id's provided")
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new apiError(404, "Playlist not found");
    }

    if (!playlist.videos.map((v) => v.toString()).includes(videoId)) {
        return res.status(200).json(new apiResponse(200, playlist, "Video not in playlist"));
    }

    playlist.videos.pull(videoId)
    await playlist.save()

    const updated = await Playlist.findById(playlistId).populate("videos")

    return res
    .status(200)
    .json(
        new apiResponse(200, updated, "Video removed from the playlist")
    )
})

const deletePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    
    if(!isValidObjectId(playlistId)){
        throw new apiError(400, "Invalid playlist ID")
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new apiError(404, "Playlist not found")
    }

    if(playlist.owner.toString() !== req.user._id.toString()){
        throw new apiError(403, "Forbidden")
    }

    await Playlist.findByIdAndDelete(playlistId)

    return res 
    .status(200)
    .json(
        new apiResponse(200, null, "Playlist deleted")
    )
})

const updatePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    const {name, description} = req.body
    
    if (!isValidObjectId(playlistId)) {
        throw new apiError(400, "Invalid playlist id");
    }

    const playlist = await Playlist.findById(playlistId);
    
    if (!playlist) throw new apiError(404, "Playlist not found");

    if (playlist.owner.toString() !== req.user._id.toString()) {
        throw new apiError(403, "Forbidden");
    }

    if(name?.trim()) playlist.name = name.trim()
    if(description?.trim()) playlist.description = description.trim()

    await playlist.save()

    const updated = await Playlist.findById(playlistId).populate("videos")

    return res
    .status(200)
    .json(
        new apiResponse(200, updated, "Playlist updated successfully")
    )
})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}