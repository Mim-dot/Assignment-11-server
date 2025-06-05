const express = require("express");
const { MongoClient, ServerApiVersion } = require("mongodb");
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
    // await client.connect();
    const allArtical=client.db('articalDB').collection('articals')
  //post artical
 app.post('/articles',async(req,res)=>{
  const newArtical=req.body
  console.log(newArtical);
  const result = await allArtical.insertOne(newArtical);
  res.send(result)
 })
 //all articals
  app.get('/articles',async(req,res)=>{
  const result = await allArtical.find().toArray();
  res.send(result)
 })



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
