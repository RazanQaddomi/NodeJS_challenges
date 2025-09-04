// . Callbacks → Promises
import { promises as fs } from 'fs';
(async () => {
  const d = await fs.readFile('a.txt');
  console.log(d.length);
})();

// . Promise.all
(async () => {
  const [a, b] = await Promise.all([fs.readFile('a.txt'), fs.readFile('b.txt')]);
  console.log(a.length + b.length);
})();

// . Race vs AllSettled

(async () => {
  try {
    const res = await Promise.race([fs.readFile('a.txt'), fs.readFile('missing.txt')]);
    console.log(res.length);
  } catch (e) {
    console.log('Race error', e.message);
  }
  const all = await Promise.allSettled([fs.readFile('a.txt'), fs.readFile('missing.txt')]);
  console.log(all.map(r => r.status));
})();

// . Error handling
const safe = fn => async (...args) => {
  try {
    return [null, await fn(...args)];
  } catch (e) {
    return [e];
  }
};

// . Retry
const retry = async (fn, times) => {
  let last;
  for (let i = 0; i < times; i++) {
    try { return await fn(); } catch (e) { last = e; }
  }
  throw last;
};

// . HTTP JSON server (core)
import http from 'http';
http.createServer((req,res)=>{
  if(req.method==='POST' && req.url==='/sum'){
    let body='';
    req.on('data',c=>body+=c);
    req.on('end',()=>{
      const {a,b}=JSON.parse(body);
      res.setHeader('Content-Type','application/json');
      res.end(JSON.stringify({sum:a+b}));
    });
  }
}).listen(3000);

// . Query params
http.createServer((req,res)=>{
  const urlObj=new URL(req.url,'http://localhost');
  if(urlObj.pathname==='/greet'){
    res.end(`Hello, ${urlObj.searchParams.get('name')}`);
  } else res.statusCode=404,res.end();
}).listen(3001);

// . Middleware concept (manual)
const run=(middlewares,req,res)=>{
  let i=0;
  const next=()=>{const mw=middlewares[i++]; if(mw) mw(req,res,next)};
  next();
};

// . Express: basic app
import express from 'express';
const app=express();
app.get('/',(req,res)=>res.send('OK'));
app.listen(3002);

// . Express: params
app.get('/users/:id',(req,res)=>res.json({id:Number(req.params.id)}));

// . Express: middleware
app.use((req,res,next)=>{const start=Date.now();res.on('finish',()=>{
  console.log(req.method,req.url,Date.now()-start)
});next();});

// . Express: error handler
app.use((err,req,res,next)=>{res.status(500).json({message:err.message})});

// . Express: validation
app.post('/users',(req,res)=>{
  if(!req.body?.email) return res.status(400).send('email required');
  res.send('ok');
});

// . Express: static
import path from 'path';
app.use('/static',express.static(path.join(process.cwd(),'public')));

// . Express: templating
app.set('view engine','ejs');
app.get('/templ',(req,res)=>res.render('index',{title:'Home'}));

// . Express: CRUD
let todos=[];
app.get('/todos',(req,res)=>res.json(todos));
app.post('/todos',(req,res)=>{todos.push(req.body);res.json(req.body)});
app.put('/todos/:i',(req,res)=>{todos[req.params.i]=req.body;res.json(req.body)});
app.delete('/todos/:i',(req,res)=>{todos.splice(req.params.i,1);res.send('deleted')});

// 47. MongoDB: connect
import mongoose from 'mongoose';
mongoose.connect('mongodb://localhost:27017/app').then(()=>console.log('connected'));

// . Mongoose: schema
const userSchema=new mongoose.Schema({
  email:{type:String,unique:true},
  createdAt:{type:Date,default:Date.now}
});
const User=mongoose.model('User',userSchema);

// . Mongoose: CRUD
(async()=>{
  const u=await User.create({email:'a@test.com'});
  await User.findOne({email:'a@test.com'});
  await User.updateOne({email:'a@test.com'},{email:'b@test.com'});
  await User.deleteOne({email:'b@test.com'});
})();

// . Mongoose: validation
userSchema.path('email').required(true).match(/.+@.+/);

// . Mongoose: index
userSchema.index({email:1,createdAt:-1});



// . Mongo transactions (session)
(async()=>{
  const s=await mongoose.startSession();
  s.startTransaction();
  await User.create([{email:'x@test.com'}],{session:s});
  await User.create([{email:'y@test.com'}],{session:s});
  await s.commitTransaction();
  s.endSession();
})();

// . Security: sanitize
app.get('/echo',(req,res)=>{const name=String(req.query.name).replace(/</g,'&lt;');res.send(name)});

// . Rate limiting
const hits={};
app.use((req,res,next)=>{const ip=req.ip;const now=Date.now();
  hits[ip]=hits[ip]||[];hits[ip]=hits[ip].filter(t=>now-t<60000);
  if(hits[ip].length>=60) return res.status(429).send('Too Many');
  hits[ip].push(now);next();});

// . Cookie & Session
import cookieParser from 'cookie-parser';
app.use(cookieParser('secret'));
app.get('/set',(req,res)=>{res.cookie('sid','123',{signed:true});res.send('ok')});
app.get('/get',(req,res)=>res.send(req.signedCookies.sid));

// . JWT login
import jwt from 'jsonwebtoken';
app.post('/login',(req,res)=>{if(req.body.user==='a'){res.json({token:jwt.sign({id:1},'secret')})}});
// . JWT verify middleware
const auth=(req,res,next)=>{
  const h=req.headers['authorization'];
  if(!h) return res.sendStatus(401);
  try{req.user=jwt.verify(h.split(' ')[1],'secret');next();}catch(e){res.sendStatus(403)}};

// . Password hashing
import bcrypt from 'bcrypt';
(async()=>{const hash=await bcrypt.hash('pass',10);console.log(await bcrypt.compare('pass',hash))})();

// . CORS
import cors from 'cors';
app.use(cors({origin:'http://localhost:3000'}));

// . File upload
import multer from 'multer';
const upload=multer({dest:'uploads/'});
app.post('/avatar',upload.single('avatar'),(req,res)=>res.send('ok'));

// . WebSocket (ws)
import { WebSocketServer } from 'ws';
const wss=new WebSocketServer({port:8080});
wss.on('connection',ws=>ws.on('message',m=>ws.send('server:'+m)));

// . Socket.IO
import { Server } from 'socket.io';
const io=new Server(3003);
io.on('connection',s=>{s.on('join',r=>s.join(r));s.on('msg',({r,m})=>io.to(r).emit('msg',m))});

// . Config per env
import dotenv from 'dotenv';
dotenv.config();
if(!['dev','test','prod'].includes(process.env.NODE_ENV)) throw Error('bad env');

// . Logger
import winston from 'winston';
const logger=winston.createLogger({format:winston.format.json(),transports:[new winston.transports.Console()]});

// . Graceful shutdown
const server=http.createServer((req,res)=>res.end('bye')).listen(4000);
process.on('SIGINT',()=>{server.close(()=>{mongoose.disconnect().then(()=>process.exit(0))})});