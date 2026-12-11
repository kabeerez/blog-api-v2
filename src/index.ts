import express from 'express'
import env from './env.ts';

const app = express()

app.use()

app.listen(env.PORT, (err)=>{
    if(err){
        console.log(err)
        process.exit(1);
    }
    console.log("Server is listening on port", env.PORT)
})