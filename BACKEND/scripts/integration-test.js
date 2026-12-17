// Opt-in real MongoDB integration test. Set TEST_MONGO_URI to a dedicated test database.
import 'dotenv/config';
import mongoose from 'mongoose';
import {createApp} from '../src/app.js';
import {connectDB} from '../src/config/db.js';
import {runHttpSuite} from './http-suite.js';
import User from '../src/models/User.js';
import Medicine from '../src/models/Medicine.js';
import {randomBytes} from 'node:crypto';
let server;
try{
  if(!process.env.TEST_MONGO_URI)throw new Error('Set TEST_MONGO_URI to a dedicated test database.');
  process.env.JWT_SECRET=randomBytes(32).toString('hex');
  process.env.REAL_MONGO_TEST='yes';
  await connectDB(process.env.TEST_MONGO_URI);
  await Promise.all([User.init(),Medicine.init()]);
  server=createApp().listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  const result=await runHttpSuite('http://127.0.0.1:'+server.address().port+'/api');
  console.log('Real MongoDB HTTP checks passed:',result.passed);
}catch(err){console.error('Integration failed:',err.message);process.exitCode=1;}
finally{if(server)await new Promise(resolve=>server.close(resolve));await mongoose.disconnect();}
