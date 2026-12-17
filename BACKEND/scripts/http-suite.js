// Shared contract exercised against the test adapter and, optionally, real MongoDB.
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import User from '../src/models/User.js';
import Medicine from '../src/models/Medicine.js';

export async function runHttpSuite(base) {
  const emails=['a','b'].map(x=>x+'-'+Date.now()+'-'+Math.random().toString(36).slice(2)+'@example.test');
  const password='TestOnly!2026';
  const demo={medicineName:'Sample A',dosage:'1 demo unit',date:'2026-06-16',time:'08:00',notes:'sample'};
  let passed=0;
  async function call(method,path,body,token,expected){
    const res=await fetch(base+path,{method,headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
    const data=res.status===204?null:await res.json();
    assert.equal(res.status,expected,method+' '+path+' '+JSON.stringify(data));passed++;return data;
  }
  const a=await call('POST','/auth/register',{name:'Test A',email:emails[0],password},null,201);
  assert.ok(a.token);assert.equal(a.user.password,undefined);
  const b=await call('POST','/auth/register',{name:'Test B',email:emails[1],password},null,201);
  try{
    await call('POST','/auth/register',{name:'Test A',email:emails[0],password},null,409);
    await call('POST','/auth/register',{name:'A',email:'broken',password:'short'},null,400);
    const login=await call('POST','/auth/login',{email:emails[0],password},null,200);
    assert.equal(login.user.id,a.user.id);
    const stored=await User.findOne({email:emails[0]}).select('+password');
    assert.notEqual(stored.password,password);assert.equal(stored.password.length,60);
    await call('POST','/auth/login',{email:emails[0],password:'Invalid!2026'},null,401);
    await call('GET','/medicines',undefined,null,401);
    await call('GET','/medicines',undefined,'forged.token.here',401);
    const expired=jwt.sign({},process.env.JWT_SECRET,{subject:a.user.id,expiresIn:-1});
    await call('GET','/medicines',undefined,expired,401);
    await call('POST','/medicines',{...demo,time:'25:00'},a.token,400);
    const created=await call('POST','/medicines',{...demo,user:b.user.id,status:'Taken'},a.token,201);
    assert.equal(created.status,'Pending');
    const other=await call('POST','/medicines',{...demo,medicineName:'Sample earlier',time:'07:00'},a.token,201);
    const list=await call('GET','/medicines?date=2026-06-16',undefined,a.token,200);
    assert.deepEqual(list.map(m=>m._id),[other._id,created._id]);
    assert.equal((await call('GET','/medicines?date=2026-06-17',undefined,a.token,200)).length,0);
    await call('GET','/medicines?date=bad',undefined,a.token,400);
    assert.equal((await call('GET','/medicines',undefined,b.token,200)).length,0);
    const path='/medicines/'+created._id;
    await call('GET',path,undefined,b.token,404);
    await call('PUT',path,demo,b.token,404);
    await call('PATCH',path+'/taken',undefined,b.token,404);
    await call('DELETE',path,undefined,b.token,404);
    await call('GET','/medicines/bad-id',undefined,a.token,400);
    const fetched=await call('GET',path,undefined,a.token,200);assert.equal(fetched.medicineName,'Sample A');
    const changed=await call('PUT',path,{...demo,notes:'updated',status:'Taken',user:b.user.id},a.token,200);assert.equal(changed.notes,'updated');assert.equal(changed.status,'Pending');
    const taken=await call('PATCH',path+'/taken',undefined,a.token,200);assert.equal(taken.status,'Taken');
    const again=await call('PATCH',path+'/taken',undefined,a.token,200);assert.equal(again.status,'Taken');
    await call('DELETE',path,undefined,a.token,204);
    await call('GET',path,undefined,a.token,404);
    await call('DELETE','/medicines/'+other._id,undefined,a.token,204);
    await call('GET','/health',undefined,null,200);
    await call('GET','/not-a-route',undefined,null,404);
    return {passed,emails,ids:[a.user.id,b.user.id]};
  } finally {
    // In the real database only delete the unique accounts created by this test.
    if(process.env.REAL_MONGO_TEST==='yes'){
      await Medicine.deleteMany({user:{$in:[a.user.id,b.user.id]}});
      await User.deleteMany({email:{$in:emails}});
    }
  }
}
