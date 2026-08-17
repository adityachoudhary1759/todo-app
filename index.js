const express= require('express');
const { MongoClient,ObjectId } = require("mongodb");
const path=require('path');
const app=express();


app.set('view engine','ejs');  
app.use(express.static(path.join(__dirname, 'public')));

const dbName="node-project";
const collectionName="todo";
const url="mongodb://localhost:27017";
const client=new MongoClient(url);

const connection=async()=>{
    const connect=await client.connect();
    return await connect.db(dbName)
}

app.use(express.urlencoded({extended:false}));

app.get("/list",async(req,res)=>{
    const db=await connection();
    const collection=db.collection(collectionName);
    const result=await collection.find({}).toArray();
    res.render("list", { result });
})

app.get("/add",(req,res)=>{
    res.render("add");
})

app.get("/update", (req, res) => {
    res.redirect("/list");
});

app.get("/update/:id",async(req,res)=>{
    const db=await connection();
    const collection=db.collection(collectionName);
    const result=await collection.findOne({
        _id:new ObjectId(req.params.id)
    });

    if(result){
        res.render("update",{ result });
    }
    else{
        res.send("ERROR!!");
    }
})

app.post("/update/:id",async(req,res)=>{
    const db=await connection();
    const collection=db.collection(collectionName);

    const result=await collection.updateOne(
        {_id:new ObjectId(req.params.id)},
        {
            $set:{
                title:req.body.title,
                description:req.body.description
            }
        }
    );

    if(result.matchedCount > 0){
        res.redirect("/list");
    }
    else{
        res.send("ERROR!!");
    }
})
 
app.post("/add",async(req,res)=>{
    const db=await connection();
    const collection=db.collection(collectionName);
    const result=await collection.insertOne(req.body);

    if(result){
        res.redirect("/list");
    }
    else{
        res.redirect("/list");
    }
}) 

app.get("/delete/:id",async(req,res)=>{
    const db=await connection();
    const collection=db.collection(collectionName);
    const result=await collection.deleteOne({
        _id:new ObjectId(req.params.id)
    });

    if(result){
        res.redirect("/list");
    }
    else{
        res.send("ERROR!!");
    }
}) 

app.post("/multi-delete", async (req, res) => {

    const db = await connection();
    const collection = db.collection(collectionName);

    let selectedTask = req.body.selectedTask;

    if (!selectedTask) {
        return res.redirect("/list");
    }

    if (!Array.isArray(selectedTask)) {
        selectedTask = [selectedTask];
    }

    const ids = selectedTask.map(id => new ObjectId(id));

    await collection.deleteMany({
        _id: { $in: ids }
    });

    res.redirect("/list");
});


app.listen(3000,()=>{
    console.log('Server is running on port 3000');
});