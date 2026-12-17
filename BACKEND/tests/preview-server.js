// Local screenshot and UI-test harness only. Uses fictional data and volatile memory.
// This is NOT a substitute for MongoDB and must never be deployed.
import bcrypt from 'bcrypt';
import {createApp} from '../src/app.js';
import {installMemoryModels} from './memoryModels.js';
process.env.JWT_SECRET='preview-test-only-secret-never-use-on-server';
const adapter=installMemoryModels();
const user=await adapter.addUser({name:'Demo Student',email:'demo@medisafe.example',password:await bcrypt.hash('DemoOnly!2026',12)});
for(const [medicineName,time,status,notes] of [
  ['Sample A','08:00','Taken','Completed example'],
  ['Sample B','09:15','Pending','Missed reminder example'],
  ['Sample C','10:05','Pending','Due reminder example'],
  ['Sample D','13:30','Pending','Upcoming example']
])await adapter.addMedicine({medicineName,dosage:'1 demo unit',date:new Date('2026-12-16T00:00:00Z'),time,status,notes,user:user._id});
createApp().listen(5500,'127.0.0.1',()=>console.log('TEST-ONLY PREVIEW running on http://127.0.0.1:5500; use simulated browser time 2026-12-16 10:10'));
