//require('dotenv').config();
import dotenv from "dotenv"
//import mongoose from 'mongoose';
//import { DB_NAME } from './constants';
//import express from "express"
import connectDB from './db/index.js';
//const app = express()

dotenv.config({
    path: '.env'
})


connectDB()
/*
(async () => {
    try {
await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
app.on("error",(error)=>{
    console.log("Error connecting to MongoDB",error);
 throw error
})
app.listen(process.env.PORT,() =>{
    console.log(`App is listening on port ${process.env.PORT}`);
})
    } catch (error){
        console.error('Error connecting to MongoDB:', error);
        throw error
    }   
    
})()
*/