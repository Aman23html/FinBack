import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { connectDB } from './config/db.js';
import userRouter from './routes/userRoute.js';
import expenseRouter from './routes/expenseRoute.js';
import incomeRouter from './routes/incomeRoute.js';
import dashboardRouter from './routes/dashboardRoutes.js';

const app = express();

const port =4000;

// middleware

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended: true}));

// db

connectDB();

// Routes

app.use("/api/user", userRouter);
app.use("/api/income", incomeRouter);
app.use("/api/expense", expenseRouter);
app.use("/api/dashboard", dashboardRouter);


app.get('/', (req, res) =>{
    res.send("API Going on");
})


app.listen(port, ()=>{
    console.log(`server : http://localhost:${port}`);
})