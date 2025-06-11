const express = require("express");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();
const cors = require("cors");
const app = express();
const port = process.env.PORT || 9000;
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.BD_USERS}:${process.env.BD_PASS}@mim.zblfuks.mongodb.net/?retryWrites=true&w=majority&appName=Mim`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
     await client.connect();
    const allArtical=client.db('articalDB').collection('articals')
      const usersCollection = client.db("articalDB").collection("loggedUsers");
  //post artical
 app.post('/articles',async(req,res)=>{
  const newArtical=req.body
  //console.log(newArtical);
  const result = await allArtical.insertOne(newArtical);
  res.send(result)
 })
 //all articals
  app.get('/articles',async(req,res)=>{
    const {  sort } = req.query
    // const sortOrder = sort === "asc" ? 1 : -1;
    // const { difficultyFilterParams } = req.query;
      let query = {};
      if (sort) {
        query = {
          category: { $regex: sort, $options: "i" },
        };
      }
  const result = await allArtical.find(query).toArray();
  res.send(result)
 })
 //--filter
 
//single
app.get("/articles/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await allArtical.findOne(query);
      res.send(result);
    });
//likes 
app.patch("/articles/:id/like", async (req, res) => {
  const id = req.params.id;
  const { likes } = req.body;
  try {
    const filter = { _id: new ObjectId(id) };
    const updateDoc = {
      $set: { likes: likes }, 
    };
    const result = await allArtical.updateOne(filter, updateDoc);
    res.send(result);
  } catch (error) {
    console.error("Error updating likes:", error);
    res.status(500).send({ message: "Failed to update like count" });
  }
});
//comment
app.patch("/articles/:id/comment", async (req, res) => {
  const id = req.params.id;
  const newComment = req.body;

  try {
    const result = await allArtical.updateOne(
      { _id: new ObjectId(id) },
      {
        $push: {
          comments: {
            user_name: newComment.user_name,
            user_photo: newComment.user_photo,
            comment: newComment.comment,
            date: new Date(),
          },
        },
      }
    );
    res.send(result);
  } catch {
    res.sendStatus(500); 
  }
});
    //--delete--
   app.delete("/articles/:id", async (req, res) => {
  const id = req.params.id;
  const query = { _id: new ObjectId(id) };
  const result = await allArtical.deleteOne(query);
  res.send(result);
});
     //---update--
    // app.get("/articles/:id", async (req, res) => {
    //   const id = req.params.id;
    //   const query = { _id: new ObjectId(id) };
    //   const result = await allArtical.findOne(query);
    //   res.send(result);
    // });
    app.put("/articles/:id", async (req, res) => {
      const id = req.params.id;
      const newUserData = req.body;
      const filter = { _id: new ObjectId(id) };
      const updateDoc = {
        $set: newUserData,
      };
      const result = await allArtical.updateOne(filter, updateDoc);
      res.send(result)
    });

 //--my post--
    app.get("/myarticles", async (req, res) => {
      const  email  = req.query;
      let query = {};
      if (email) {
        query = { userEmail: email };
      }
      const result = await allArtical.find(query).toArray();
      res.send(result);
    });
  
    //--uid---
    app.post("/users", async (req, res) => {
      const userInfo = req.body;
      console.log(userInfo);
      const result = await usersCollection.insertOne(userInfo);
      res.send(result);
    });
    //--------
    app.get("/myarticals/:uid", async (req, res) => {
      const uid = req.params.uid;
      console.log(uid);
      const query = { uid: uid };
      const tasks = await allArtical.find(query).toArray();
      console.log(tasks);
      res.send(tasks);
    });
   // Get 6 tasks with the nearest deadlines
    app.get("/featured" , async (req, res) => {
      try {
        const tasks = await allArtical
          .find({})
          .sort({ deadline: 1 })
          .limit(6)
          .toArray();
        res.send(tasks);
      } catch (error) {
        console.error("Error fetching featured tasks:", error);
        res.status(500).send({ message: "Failed to fetch featured tasks" });
      }
    });






    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Knowledge Sharing!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

