// Test-only adapter: substitutes model operations so HTTP routes can be tested
// without a running MongoDB instance. Never imported by the production server.
// Mongoose documents still perform schema validation; persistence/index behavior
// must be tested separately using scripts/integration-test.js.
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Medicine from '../src/models/Medicine.js';
const same=(a,b)=>a instanceof Date&&b instanceof Date?a.getTime()===b.getTime():String(a)===String(b);
export function installMemoryModels() {
  const users=[];const meds=[];
  const matches=(doc,filter)=>Object.entries(filter).every(([k,v])=>same(doc[k],v));
  const find=(array,filter)=>array.find(d=>matches(d,filter))||null;
  const add=async(Model,array,body)=>{const doc=new Model(body);await doc.validate();array.push(doc);return doc;};
  User.exists=async filter=>find(users,filter);
  User.create=body=>add(User,users,body);
  User.findOne=filter=>({select:async()=>find(users,filter)});
  Medicine.create=body=>add(Medicine,meds,body);
  Medicine.find=filter=>({sort:async()=>meds.filter(d=>matches(d,filter)).sort((a,b)=>a.date-b.date||a.time.localeCompare(b.time))});
  Medicine.findOne=async filter=>find(meds,filter);
  Medicine.findOneAndUpdate=async(filter,update)=>{const doc=find(meds,filter);if(!doc)return null;doc.set(update.$set);await doc.validate();return doc;};
  Medicine.findOneAndDelete=async filter=>{const i=meds.findIndex(d=>matches(d,filter));return i===-1?null:meds.splice(i,1)[0];};
  return {users,meds,addUser:body=>add(User,users,body),addMedicine:body=>add(Medicine,meds,body),id:()=>new mongoose.Types.ObjectId()};
}
