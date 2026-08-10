const express =require('express');

const cors = require('cors');

require("dotenv").config();

const { MongoClient, ServerApiVersion, ObjectId, Collection } = require('mongodb');

const app=express();

const port = process.env.PORT || 3000;

//const admin = require("firebase-admin");

// const { initializeApp, cert } = require("firebase-admin/app");

// const { getAuth } = require("firebase-admin/auth");

// const serviceAccount = require("./firebase-admin-sdk.json");


//firebase admin sdk
 



// initializeApp({
//   credential: cert(serviceAccount)
// });

// console.log(admin);

// const { initializeApp, cert } = require("firebase-admin/app");

// const { getAuth } = require("firebase-admin/auth");

// const serviceAccount = require("./serviceAccountKey.json");

// initializeApp({
//   credential: cert(serviceAccount)
// });







app.use(cors());
app.use(express.json());




// const verifyFireBaseToken=async(req,res,next)=>{

//   console.log('in the verify middleware', req.headers.authorization);
//   //if no header
//   if(!req.headers.authorization){

//     console.log(req.headers);

//     return res.status(401).send({message: 'no header unauthorized access'})

//   }

//   const token= req.headers.authorization.split(' ')[1];

//   console.log(token);

//   //if no token
//   if(!token){

//     return res.status(401).send({message: 'no token unauthorized access'})

//   }

//   // verify token

//   try{

//    // const decoded = await admin.auth().verifyIdToken(token);
//    const decoded = await getAuth().verifyIdToken(token);
//     console.log('after decode token' , decoded);
//     req.token_email=decoded.email;
//     next();

//   }
//   catch(error){

//    console.log("Firebase verification error:", error);

//     return res.status(401).send({message: 'wrong token unauthorized access'});

//   }


  

// }







//db userName:   simpleDBUser
//db password:   EZZBBbvMw8A3t87i 

//const uri = "mongodb://simpleDBUser:<db_password>@ac-rcrsb62-shard-00-00.kdnyzhn.mongodb.net:27017,ac-rcrsb62-shard-00-01.kdnyzhn.mongodb.net:27017,ac-rcrsb62-shard-00-02.kdnyzhn.mongodb.net:27017/?ssl=true&replicaSet=atlas-z5rs63-shard-0&authSource=admin&appName=Cluster0";

//const uri = "mongodb+srv://farabistripe777_db_user:oT6nhv6u34yYX9XI@cluster0.5t9yead.mongodb.net/?appName=Cluster0";

const uri = `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-dji19ad-shard-00-00.5t9yead.mongodb.net:27017,ac-dji19ad-shard-00-01.5t9yead.mongodb.net:27017,ac-dji19ad-shard-00-02.5t9yead.mongodb.net:27017/?ssl=true&replicaSet=atlas-f0uivz-shard-0&authSource=admin&appName=Cluster0`;





const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});





app.get('/',(req,res)=>{

    res.send('Simple Crud Server is Running');

});

// app.listen(port,()=>{
//     console.log(`simple crud server is running on port ${port}`);
// });


async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

   //add database related apis here

   //this is mongodb function to initialize database
   const myDatabase=client.db("myDatabase");
   const myCollection=myDatabase.collection("usersTransactions");


   //for posting data into the server 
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
    const cursor=myCollection.find(query).sort({ orderDate: -1 ,amount: 1});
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


//run().catch(console.dir);

module.exports = app;
















// const express =require('express');

// const cors= require('cors');

// const app= express();

// const port = process.env.port || 3000;

// app.use(cors());

// app.use(express.json());

// app.get('/',(req,res)=>{
//     res.send("user server is available");
// });

// const users=[

//     {id:1,name:'sam',email:"A@b.com"},
//     {id:2,name:'Cham',email:"A@b.com"},
//     {id:3,name:'Kra',email:"A@b.com"},
// ]

// app.get('/users',(req,res)=>{
//     res.send(users);
// })

// app.post('/users',(req,res)=>{
//     console.log('post method called',req.body);
//     const newUser=req.body;
//     newUser.id=users.length+1;
//     users.push(newUser);
//     res.send(newUser);
// });

// app.listen(port,()=>{
//     console.log(`user server started on port ${port}`);
// });










// see bellow--------------------->>>>>
//+++++++++++++++++++++++++++++++++++++
//$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$


// app.post('/users',async(req,res)=>{

//      // console.log('hitting the users post api');

//        const newUser=req.body;
//        console.log('user info',newUser);

//        const result=await usersCollection.insertOne(newUser);
//        res.send(result);

//    });








//  app.get('/users',async(req,res)=>{

  //       //checking query email in nodemon
  //       console.log(req.query.email);

  //       const email= req.query.email;
  //       const query={};
  //       if(email){
  //           query.email=email;
  //       }
  //       //---------now put query into usersCollection.find() function
  //       const cursor=usersCollection.find(query);

  //       const result=await cursor.toArray();

  //       res.send(result);

         

  //  });


  //  app.get('/users/:id', async(req,res)=>{

  //     const id = req.params.id;
  //     console.log('need user with id',id);

  //     const query={_id: new ObjectId(id)};

  //     const result = await usersCollection.findOne(query);

  //     res.send(result);


  //  });




  //  app.patch('/users/:id',async(req,res)=>{

  //        const id =req.params.id;

  //        const updatedUser=req.body;

  //        console.log('to update ', id, updatedUser);

  //        const query={_id: new ObjectId(id)}

  //        const update = {
                
  //           $set:{

  //               name:updatedUser.name,
  //               email:updatedUser.email

  //           }
  //        }

  //        const options={};

  //        const result= await usersCollection.updateOne(query,update,options);

  //        res.send(result);

  //  });

  //  app.delete('/users/:id',async(req,res)=>{

  //      console.log(req.params.id);

  //      //console.log('delete a user from database');

  //      const id =req.params.id;

  //      const query={_id: new ObjectId(id)}

  //      const result = await usersCollection.deleteOne(query);

  //      res.send(result);

  //  });





