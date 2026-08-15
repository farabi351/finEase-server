const express =require('express');

const cors = require('cors');

require("dotenv").config();

const app=express();


const port = process.env.PORT || 3000;

const { MongoClient, ServerApiVersion, ObjectId, Collection } = require('mongodb');




app.use(cors());
app.use(express.json());







const uri = `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-dji19ad-shard-00-00.5t9yead.mongodb.net:27017,ac-dji19ad-shard-00-01.5t9yead.mongodb.net:27017,ac-dji19ad-shard-00-02.5t9yead.mongodb.net:27017/?ssl=true&replicaSet=atlas-f0uivz-shard-0&authSource=admin&appName=Cluster0`;





const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});


app.get('/',(req,res)=>{

    res.send('fin ease sever is running');
})



 //this is mongodb function to initialize database
  





async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();



   //add database related apis here
   const myDatabase=client.db("myDatabase");
   const myCollection=myDatabase.collection("usersTransactions");




    app.post('/transaction',async(req,res)=>{

        //console.log('hitting the transactions post api');
        const newUser=req.body;
        console.log('user info',newUser);

        //this is mongodb function for inserting user into the database
        const result= await myCollection.insertOne(newUser);
        res.send(result);

   });

  
 

   //getting all data from the server
   app.get('/transaction',async(req,res)=>{

    console.log('headers', req.headers);

    //getting data for query parameter    
     const email=req.query.email;
      const query={};

      if(email){
        query.email=email;
      }

      console.log("MongoDB query:", query);


    //this is mongodb function to find a data from the database
    // this is a mongodb function make the result into array 
    const cursor=myCollection.find(query).sort({ date: -1 ,amount: 1});
    const result=await cursor.toArray();
    res.send(result);

   });



   //getting single item
   
       app.get('/transaction/:id',async(req,res)=>{
   
         const id=req.params.id;
   
         console.log("need user with id",id);
   
         //mongodb function to find single data in the database
         const query={_id: new ObjectId(id)};
         const myResult= await myCollection.findOne(query);
         res.send(myResult);
   
   
   
      });
   
      //getting data for total amount of this category
      app.get('/transaction-summary',async(req,res)=>{
   
       const email=req.query.email;
   
       //console.log("Email:", email);
   
       const result=await myCollection.aggregate([
   
         {
           $match: {
             email:email
           }
         },{
           $group: {
             _id: "$category",
             totalAmount: { 
               $sum: { $toDouble: "$amount" }
             }
           }
         }
       ]).toArray();
   
       res.send(result);
   
      });
   
   
     
   
   
   
   
   
   
   
      //getting data for total income 
   
      app.get('/transaction-income',async(req,res)=>{
   
         const email=req.query.email;
   
         console.log(email);
   
         const result = await myCollection.aggregate([
                  
           {
   
             $match:{
               email:email,
                type: "income",
             }
   
           },{
   
             $group:{
               _id:"income",
               
                 totalIncome:{
                   $sum:{$toDouble:"$amount"}
                 
               }
             }
   
           }
   
         ]).toArray();
   
         res.send(result);
   
      });
   
   
   //  getting data for total expense 
   
      app.get('/transaction-expense',async(req,res)=>{
   
         const email=req.query.email;
   
         console.log(email);
   
         const result = await myCollection.aggregate([
                  
           {
   
             $match:{
               email:email,
               type: "expense",
             }
   
           },{
   
             $group:{
               _id:"expense",
               
                 totalExpense:{
                   $sum:{$toDouble:"$amount"}
                 
               }
             }
   
           }
   
         ]).toArray();
   
         res.send(result);
   
      });
   
   
      //getting data for monthly total
   
      app.get('/transaction-monthlyTotal',async(req,res)=>{
   
       const email=req.query.email;
   
       console.log(email);
   
       const result=await myCollection.aggregate([
   
        {
         $match:{
           email:email,
           type:"income"
         }
        },
   
        {
         $addFields:{
           dateObj:{
             $dateFromString:{
               dateString:"$date"
             }
           }
         }
        },
   
        {
         $group:{
           _id:{
             year:{$year: "$dateObj"},
             month:{$month: "$dateObj"}
           },
   
           totalIncome:{
             $sum: {
               $toDouble: "$amount"
             }
           }
         }
        },
   
          {
         $sort: {
           "_id.year": 1,
           "_id.month": 1
         }
       }
   
   
   
   
       ]).toArray();
     
   
       res.send(result);
   
   
      });
   
   
   
   
   
   
   
   
      //update data
   
      app.patch('/transaction/:id',async(req,res)=>{
   
          const id = req.params.id;
          const updatedUser=req.body;
   
          console.log('to update', id,updatedUser)
          const query={_id: new ObjectId(id)}
          
          const update={
             $set:{
   
               type: updatedUser.type,
               description:updatedUser.description,
               category:updatedUser.category,
               amount:updatedUser.amount,
               date:updatedUser.date,
   
             }
          }
   
          const options={}
   
          const result=await myCollection.updateOne(query,update,options);
   
          res.send(result);
   
   
   
      });
   
   
     app.delete('/transaction/:id',async(req,res)=>{
   
       console.log(req.params.id);
   
       console.log('delete a user from database')
   
       const id=req.params.id;
   
       //mongodb functions that delete data inside the database
       const query={_id: new ObjectId(id)};
       const result= await myCollection.deleteOne(query);
   
       res.send(result);
   
   
     });

   


    // Send a ping to confirm a successful connection
   // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    //await client.close();
  }
}


run().catch(console.dir);

app.listen(port, ()=>{
    console.log(`smart server is running on port: ${port}`);
})



































