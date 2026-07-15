import { v2 as cloudinary } from "cloudinary"
import fs from "fs"

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null

        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET
        });

        const response = await cloudinary.uploader.upload(localFilePath, {         //upload the file on cloudinary
            resource_type: "auto"
        })
        console.log("File is uploaded", response.url);
        fs.unlinkSync(localFilePath)
        return response
    } 
    catch (error) {
        console.log("Cloudinary error:", error.message)
        fs.unlinkSync(localFilePath)       //remove the temporary saved file on the server, as the upload got failed
        return null;
    }
}

export {uploadOnCloudinary}
