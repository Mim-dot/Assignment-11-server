const express = require("express");
const admin = require("firebase-admin");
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
//---
const decoded = Buffer.from(
  process.env.FB_SERVICE_ACCOUNT_KEY,
  "base64"
).toString("utf8");
var serviceAccount = JSON.parse(decoded);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
//---

// const serviceAccount = require("./assi-11-firebase-key.json");
// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount)
// });

const verifyFireBaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).send({ message: "Unauthorized: No token" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.decoded = decoded;
    console.log("Decoded token:", req.decoded);
    next();
  } catch (error) {
    return res.status(401).send({ message: "Unauthorized: Invalid token" });
  }
};

const verifyTokenEmail = (req, res, next) => {
  if (req.query.email !== req.decoded.email) {
    res.status(403).send({ message: "forbidden access" });
  }
  next();
};

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    //await client.connect();
    const allArtical = client.db("articalDB").collection("articals");
    const usersCollection = client.db("articalDB").collection("loggedUsers");
    //post artical
    app.post("/articles", verifyFireBaseToken, async (req, res) => {
      const newArtical = req.body;
      //console.log(newArtical);
      const result = await allArtical.insertOne(newArtical);
      res.send(result);
    });
    //all articals
    app.get(
      "/articles",
      verifyFireBaseToken,

      async (req, res) => {
        const { sort } = req.query;
        let query = {};
        if (sort) {
          query = {
            category: { $regex: sort, $options: "i" },
          };
        }
        const result = await allArtical.find(query).toArray();
        res.send(result);
      }
    );
    //--filter

    //single
    app.get("/articles/:id",verifyFireBaseToken, async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await allArtical.findOne(query);
      if (!result) return res.status(404).send({ message: "Article not found" });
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
                user_email: newComment.user_email,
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
    app.get(
      "/articles/:id",
      verifyFireBaseToken,
      verifyTokenEmail,
      async (req, res) => {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await allArtical.findOne(query);
        res.send(result);
      }
    );

    app.put("/articles/:id", verifyFireBaseToken, async (req, res) => {
      const id = req.params.id;
      const newUserData = req.body;
      const filter = { _id: new ObjectId(id) };

      try {
        const article = await allArtical.findOne(filter);

        if (!article) {
          return res.status(404).send({ message: "Article not found" });
        }

        if (article.email !== req.decoded.email) {
          return res
            .status(403)
            .send({ message: "Forbidden: You are not the creator" });
        }
        const updateDoc = {
          $set: newUserData,
        };

        const result = await allArtical.updateOne(filter, updateDoc);
        //console.log(result);
        res.send({ result });
      } catch (error) {
        console.error("Error updating article:", error);
        res.status(500).send({ message: "Internal server error" });
      }
    });

    //-- my post --
    app.get(
      "/myarticles",
      verifyFireBaseToken,
      verifyTokenEmail,
      async (req, res) => {
        const email = req.query.email;
        const query = { email };
        const result = await allArtical.find(query).toArray();
        res.send(result);
      }
    );

    //----url----
    // app.get("/myarticals/:uid",verifyFireBaseToken, async (req, res) => {
    //   const uid = req.params.uid;
    //  //console.log('req header',req.headers);
    //  if (uid !==req.decoded.uid) {
    //   return res.status.apply(403).message({message:'forbidden access'})
    //  }
    //   const query = { uid: uid };
    //   const tasks = await allArtical.find(query).toArray();
    //   //console.log(tasks);
    //   res.send(tasks);
    // });
    // Get 6 tasks with the nearest deadlines
    app.get("/featured", async (req, res) => {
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

    //--uid---
    app.post("/users", async (req, res) => {
      const userInfo = req.body;
      //console.log(userInfo);
      const result = await usersCollection.insertOne(userInfo);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    // console.log(
    //   "Pinged your deployment. You successfully connected to MongoDB!"
    // );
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
