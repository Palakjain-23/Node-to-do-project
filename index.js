import { publicDecrypt } from 'crypto'
import express from 'express'
import path from 'path'
import { MongoClient, ObjectId } from 'mongodb'
import dotenv from 'dotenv'

dotenv.config()
const dbname='NodeProject'
const collectionName="todo"
const port=process.env.PORT||3200;
const url=process.env.mongoURL;
const client=new MongoClient(url)

const app = express()
const publicPath = path.resolve('public')

app.use(express.static(publicPath))
app.use(express.urlencoded({extended:false}))

app.set('view engine','ejs')

const connection = async()=>{
    const connect = await client.connect();
    return await connect.db(dbname);
}

app.get('/',async(req,resp)=>{
    const db = await connection();
    const collection  = db.collection(collectionName)
    const result = await collection.find().toArray();
    resp.render('list',{result})
})
app.get('/add',(req,resp)=>{
    resp.render('add')
})
app.get('/update',(req,resp)=>{
    resp.render('update')
})
app.post('/update',(req,resp)=>{
    resp.redirect('/')
})
app.post('/add',async(req,resp)=>{
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = collection.insertOne(req.body)
    resp.redirect('/')
})
app.get('/delete-item/:id',async(req,resp)=>{
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.deleteOne({_id:new ObjectId(req.params.id)})
    resp.redirect('/')
})
app.get('/update-item/:id',async(req,resp)=>{
    const db = await connection();
    const collection = db.collection(collectionName)
    const result = await collection.findOne({_id: new ObjectId(req.params.id)})
    // console.log(result);
    resp.render('update',{result})
})
app.post('/update-item/:id',async(req,resp)=>{
    console.log(req.body);
    
    const db = await connection();
    const collection = db.collection(collectionName)
    const filter = {_id:new ObjectId(req.params.id)}
    const update = {$set:req.body}
    const result = await collection.updateOne(filter,update)
    resp.redirect('/')
})
app.post('/multi-del',async(req,resp)=>{
    const db = await connection()
    const collection = db.collection(collectionName)
    let selectedtext = undefined
    if(Array.isArray(req.body.selectedtext)){
        selectedtext = req.body.selectedtext.map((id)=>new ObjectId(id))
    }else{
        selectedtext =[new ObjectId(req.body.selectedtext)]
    }
    const result = await collection.deleteMany({_id:{$in:selectedtext}})
    resp.redirect('/')
})
app.listen(port)
