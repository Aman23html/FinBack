import mongoose from "mongoose";

export const connectDB = async ()=>{
    await mongoose.connect("mongodb+srv://amanatka2345_db_user:VJWX7VZg4m88WD5C@cluster0.ac6h0hs.mongodb.net/")
    .then(()=> console.log("DB connected"));
}