import incomemodel from "../models/incomeModel.js";
import XLXS from 'xlsx';
import getDateRange from "../utils/dataFilter.js";
// Add income

export async function  addIncome(req, res){
    const userId = req.user._id
    const {description, amount, category, date} = req.body;

    try {
        if(!description || amount == null || amount === "" || !category || !date){
            return res.status(400).json({
                success : false,
                message : " All fields are required"
            });
        }

        const newIncome = new incomemodel({
            userId,
            description,
            amount, 
            category,
            date : new Date(date)
        });

        await newIncome.save()
        res.json({
            success : true, 
            message : "Income added successfully"
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });
        
    }
}

// to get income

export async function getAllIncome(req, res){
    const userId = req.user._id;
    try {
        const income = await incomemodel.find({userId}).sort({date : -1});
        res.json(income);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });
        
    }
}

// update an income
export async function updateIncome(req, res){
    const {id} = req.params;
    const userId = req.user._id;
    const{description, amount} = req.body;

    try {
        const updateIncome = await incomemodel.findOneAndUpdate(
            { _id:id, userId},
            {description, amount},
            {new : true}
        );

        if(!updateIncome){
            return res.status(404).json({
                success : false,
                message : "Income not Found"
            });
        }

        res.success({
            success : true,
            message : "Income updated successfully",
            data : updateIncome
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });
        
    }
}

//  to delete an income 

export async function deleteIncome (req, res) {
    try {
        const income = await incomemodel.findByIdAndDelete({_id : req.res.params.id});
        if(!income) {
            return req.res.status(404).json({
                success : false,
                message : "Income Not findOneAndUpdate"
            });
        }

        return res.json({
            success : true,
            message: "Income successfully deleted"
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });
        
    }
}


// download the data in the excel sheet
export async function downloadIncomeExcel(req, res) {
    const userId = req.user._id
    try {
        const income = await incomemodel.find({userId}).sort({date:-1});
        const plainData = income.map((inc)=>({
            Description : inc.description,
            Amount : inc.amount,
            Category : inc.category,
            Date : new Date(inc.date).toLocaleDateString(),
        }));
        
        const worksheet = XLXS.utils.json_to_sheet(plainData);
        const workbook = XLXS.utils.book_new();
        XLXS.utils.book_append_sheet(workbook, worksheet, "Income");
        const file = XLXS.write(workbook, { bookType: "xlsx", type: "buffer" });

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader(
            "Content-Disposition",
            'attachment; filename="income_details.xlsx"'
        );
        res.send(file);
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });
        
    }
}

// to get income overview

export async function getIncomeOverview(req, res) {
    try {
        const userId = req.user._id;
        const {range = "monthly"} = req.query;
        const {start, end} = getDateRange(range);

        const incomes = await incomemodel.find({
            userId,
            date : {$gte : start, $lte : end},
        }).sort({date : -1});

        const totalIncome = incomes.reduce((acc, cur) => acc + cur.amount, 0);
        const averageIncome = incomes.length > 0 ? totalIncome / incomes.length : 0;
        const numberOfTransactions = incomes.length;
        const recentTransactions = incomes.slice(0, 9);

        res.json({
            success: true,
            data : {
                totalIncome,
                averageIncome,
                numberOfTransactions,
                recentTransactions,
                range
            }
        })

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "Server Error"
        });
        
    }
}