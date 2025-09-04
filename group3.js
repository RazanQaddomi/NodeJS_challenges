// . Streams: transform
import { Transform } from 'stream';
const upperTransform = new Transform({
  transform(chunk, enc, cb) { cb(null, chunk.toString().toUpperCase()); }
});
process.stdin.pipe(upperTransform).pipe(process.stdout);

// . Streams: CSV parse
import readline from 'readline';
import fs from 'fs';
const rl2 = readline.createInterface({ input: fs.createReadStream('data.csv') });
rl2.on('line', line => { const [name, age] = line.split(','); console.log(JSON.stringify({ name, age })) });

// . Buffer & encoding
const b64='SGVsbG8gd29ybGQ=';
const buf3=Buffer.from(b64,'base64');
console.log(buf3.toString('utf8'));
console.log(buf3.toString('base64'));

// . Cluster
import cluster from 'cluster';
import os from 'os';
import http from 'http';
if(cluster.isPrimary){
  for(const _ of os.cpus()) cluster.fork();
  cluster.on('exit',(w)=>console.log('worker exit',w.process.pid));
}else{
  http.createServer((req,res)=>res.end('ok')).listen(3000);
  console.log('worker',process.pid);
}

// . Child process exec
import { exec } from 'child_process';
exec('ls -la',(err,stdout)=>console.log(stdout.length));

// . Child process spawn
import { spawn } from 'child_process';
const sp = spawn('node',['-v']);
sp.stdout.on('data', d=>process.stdout.write(d));

// . Worker Threads
import { Worker } from 'worker_threads';
if(!process.env.WORKER){
  const w = new Worker(__filename, { env: { WORKER: '1' } });
  w.on('message',console.log);
}else{
  const fib = n => n<=1?n:fib(n-1)+fib(n-2);
  postMessage(fib(20));
}

// . MessageChannel
import { MessageChannel } from 'worker_threads';
const { port1, port2 } = new MessageChannel();
port1.on('message',msg=>console.log('received',msg));
port2.postMessage('hello');

// . Perf hooks
import { performance, PerformanceObserver } from 'perf_hooks';
const obs = new PerformanceObserver((list) => { console.log(list.getEntries()[0].duration); });
obs.observe({entryTypes:['measure']});
performance.mark('start');
setTimeout(()=>performance.mark('end') && performance.measure('test','start','end'),100);

// . Caching: memory
let cache={};
app.get('/data',(req,res)=>{
  const now=Date.now();
  if(cache.value && now-cache.ts<5000) return res.send(cache.value);
  cache={value:'fresh',ts:now};res.send(cache.value);
});


// . Queue (BullMQ)
const queue = new Queue('email:send'); queue.add({to:'a@b.com'}); queue.process(5, async job=>{/* send */});

// . Microservice HTTP
 fetch(`serviceB/sum?a=${a}&b=${b}`)

// . GraphQL (Apollo)
import { ApolloServer, gql } from 'apollo-server';
const typeDefs = gql`type Query { hello: String }`;
const resolvers = { Query: { hello: () => 'Hello' } };
const server = new ApolloServer({ typeDefs, resolvers });
server.listen();

// . GraphQL mutation
const typeDefs2 = gql`type Mutation { add(a:Int,b:Int): Int }`;
const resolvers2 = { Mutation: { add: (_, {a,b}) => a+b } };

// . TypeScript: types
 User = { id:number, email:string };
 import { User } from './types';

// . TS + Node config
 tsconfig.json;
 { "compilerOptions"; { "target"; "ES2022", "module";"ESNext" } }

//. Zod validation
import { z } from 'zod';
const schema=z.object({ email:z.string().email(), age:z.number() });
try{schema.parse({email:'a@b',age:20})}catch(e){console.log('400')}

// . Feature flags
if(process.env.FEATURE_NEW_HOME==='true'){app.get('/home',(req,res)=>res.send('new'))}else{app.get('/home',(req,res)=>res.send('old'))}

// . OpenAPI (Swagger)
import swaggerUi from 'swagger-ui-express';
const swaggerDocument={swagger:'2.0',info:{title:'API',version:'1.0.0'},paths:{}};
app.use('/docs',swaggerUi.serve,swaggerUi.setup(swaggerDocument));

//  Testing: Jest unit
test('sum',()=>{expect(sum(2,3)).toBe(5)});

// . Testing: Supertest
test('GET /health',async()=>{await request(app).get('/health').expect(200).expect({ok:true})});

// . Mocking
 jest.mock('fs'); fs.readFile.mockImplementation((p,c)=>c(null,'hello'));


// . Env config library
 import dotenv from 'dotenv'; import { z } from 'zod'; dotenv.config(); const schema2=z.object({NODE_ENV:z.string()}); schema2.parse(process.env);

// . Helmet & Security headers
import helmet from 'helmet'; app.use(helmet());

// . Input size limit
app.use(express.json({limit:'100kb'}));


