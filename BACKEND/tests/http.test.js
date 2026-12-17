import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/app.js';
import {installMemoryModels} from './memoryModels.js';
import {runHttpSuite} from '../scripts/http-suite.js';
test('HTTP route contract with test-only in-memory model adapter',async()=>{
  process.env.JWT_SECRET='test-only-secret-never-use-in-production';
  delete process.env.REAL_MONGO_TEST;
  installMemoryModels();
  const server=createApp().listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  try{const result=await runHttpSuite('http://127.0.0.1:'+server.address().port+'/api');assert.equal(result.passed,30);}
  finally{await new Promise(resolve=>server.close(resolve));}
});
