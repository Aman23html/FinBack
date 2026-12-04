import User from "../models/usermodel.js";
import validator from "validator";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'lfiuerwgibsuvhduhv';
const TOKEN_EXPIRES ='24h';


const createToken = (userId)=>
    jwt.sign({id: userId}, JWT_SECRET, {expiresIn : TOKEN_EXPIRES});



export async function registerUser(req, res){
    const {name, email, password} = req.body;
    if(!name || !email|| !password){
        return res.status(400).json({
            success : false,
            message : "All field needed"
        })
    }

    if(!validator.isEmail(email)){
        return res.status(400).json({
            success : false,
            message : "Invalid email"
        });
    }

    if(password.length < 8){
        return res.status(400).json({
            success : false,
            message : "Password must be at least of 8 Character."
        })
    }

    try {
        if(await User.findOne({email})){
            return res.status(409).json({
                success : false,
                message : "Email already exist"
            })
        }

        const hashed = await bcrypt.hash(password, 10);
        const user = await User.create({name, email, password:hashed});
        const token = createToken(user._id);
        res.status(201).json({
            success: true,
            token,
            user : {id: user._id, name:user.name, email: user.email}
        });
    }
    catch (er) {
        console.error(er);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });

    }
}


export async function loginUser(req, res){
    const {email, password} = req.body;
    if(!email || ! password){
        return response.status(400).json({
            success : false,
            message : "Both field needed"
        });
    }

    

    try {
        const user = await User.findOne({email});
        if(!user){
            return res.status(401).json({
                success: false,
                message : "user not found, try again"
            });
            
        }
        const match = await bcrypt.compare(password, user.password);
        if(!match){
            return res.status(401).json({
                success: false,
                message : "Password incorrect, try again"
            });
        }

        const token= createToken(user._id);
        return res.status(200).json({
            success: true,
            token,
            user: {
                id : user._id,
                name : user.name,
                email : user.email

            }
        });

    }  catch (er) {
        console.error(er);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });

    }
}


// to get login user details

export async function getCurrentUser(req, res){
    try {
        const user= await User.findById(req.user.id).select("name email");
        if(!user){
            return res.status(404).json({
                success : false,
                message : "User Not found"
            });
        }
        res.json({success: true, user});
    } catch (er) {
        console.error(er);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });

    }
}


// to update user profile 
export async function updateProfile(req, res){
    const {name, email}= req.body;
    if(!name || !email || !validator.isEmail(email)){
        return res.status(400).json({
            success : false,
            message : "valid email and name need"
        });
    }

    try{
        const exists = await User.findOne({email, _id:{$ne : req.user.id}});
        if(exists) {
            return res.status(409).json({
                success : false,
                message: "Email already in Use."
            })
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            {name, email},
            {new: true, runValidators: true, select: "name email"}  // need
        );
        res.json({
            success : true,
            user
        })
    }

    catch (er) {
        console.error(er);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });

    }
       
}


// to update password
export async function updatePassword(req, res){
    const {currentPassword, newPassword}= req.body;
    if(!currentPassword || !newPassword || !newPassword.lenght<8){
        return res.status(400).json({
             success : false,
            message : "Password invalid or too short"
        })
    }
    try {
        const user = await User.findById(req.user.id).select("password");
        if(!user) {
            return res.status(404).json({
                success : false,
                message : "User Not found"
            });
        }

        const match = await bcrypt.compare(currentPassword, user.password);
        if(!match){
            return res.status(401).json({
                success : false,
                messages : "Current password is incorrect."
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        res.json({
            success : true,
            message : "password change"
        })
    } catch (er) {
        console.error(er);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });

    }
}
