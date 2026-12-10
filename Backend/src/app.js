import 'dotenv/config'
import express, { json } from 'express';
import connectDB from './database/database.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
//Routings:
import authRoutes from './routes/auth.routes.js';
import noteRoutes from './routes/note.routes.js';

app.use('/auth',authRoutes);
app.use('/note',noteRoutes);


app.use((err,req,res,next) => {
  console.error(err);
  const status = err.status || 500;
  const message = status === 401 ? "Unauthorized" : "Internal Server Error";
  res.status(status).json({
    success:false,
    message
  })
});

//Port Listening and DataBase Connection (Has the DB Re-Conntivity Login)
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  try {
    const totalTrial = 5;
    let trialCount = 1;
    let isConnect = await connectDB();

    while (!isConnect && trialCount < totalTrial) {
      console.log(`$Trying to Re-Connect To DataBase: ${trialCount}`);
      trialCount++;
      await delay(2000)
      isConnect = await connectDB();
    }

    if(isConnect) {
      console.log("Database Connected Successfully");
      app.listen(port, () => {
        console.log(`Server Running at Port: ${port}`);
      });
    } else {
      throw new Error(`Failed to connect to the database after ${totalTrial} attempts. Server not started.`);
    }

  } catch (err) {
    console.error("ERROR: ", err.message);
    console.error(err.stack);
    process.exit(1);
  }
})();