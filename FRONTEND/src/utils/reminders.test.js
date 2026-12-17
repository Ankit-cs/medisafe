import test from 'node:test';
import assert from 'node:assert/strict';
import {reminderLabel,localDate,localTime,sortMedicines,dashboardSchedule} from './reminders.js';
import {validateMedicine,validateAuth} from './validation.js';
const now=new Date(2026,5,16,10,15,0);
const record=(date,time,status='Pending')=>({date,time,status});
test('local date and time formatting',()=>{assert.equal(localDate(now),'2026-06-16');assert.equal(localTime(now),'10:15');});
test('at exact scheduled minute is Due Now',()=>assert.equal(reminderLabel(record('2026-06-16','10:15'),now),'Due Now'));
test('14 minutes 59 seconds late is Due Now',()=>assert.equal(reminderLabel(record('2026-06-16','10:01'),new Date(2026,5,16,10,15,59)),'Due Now'));
test('exactly 15 minutes late is Missed',()=>assert.equal(reminderLabel(record('2026-06-16','10:00'),now),'Missed'));
test('future day and future time are Upcoming',()=>{assert.equal(reminderLabel(record('2026-06-17','08:00'),now),'Upcoming');assert.equal(reminderLabel(record('2026-06-16','10:16'),now),'Upcoming');});
test('previous day is Missed; Taken takes priority',()=>{assert.equal(reminderLabel(record('2026-06-15','23:59'),now),'Missed');assert.equal(reminderLabel(record('2026-06-15','23:59','Taken'),now),'Taken');});
test('sort date then time without mutating input',()=>{const rows=[record('2026-06-17','06:00'),record('2026-06-16','11:00'),record('2026-06-16','08:00')];assert.equal(sortMedicines(rows)[0].time,'08:00');assert.equal(rows[0].time,'06:00');});
test('form validation checks invalid dates and byte limit',()=>{assert.ok(validateMedicine({medicineName:'',dosage:'x',date:'2026-02-30',time:'25:00',notes:''}).date);assert.ok(validateAuth({name:'Demo',email:'d@example.com',password:'é'.repeat(40)},true).password);});

test('after save, dashboard opens the saved day including future and past dates',()=>{
  assert.deepEqual(dashboardSchedule('2026-06-18',now),{day:'2026-06-18',mode:'date'});
  assert.deepEqual(dashboardSchedule('2026-06-15',now),{day:'2026-06-15',mode:'date'});
  assert.deepEqual(dashboardSchedule('2026-06-16',now),{day:'2026-06-16',mode:'today'});
});
test('missing, malformed or impossible saved dates default to today',()=>{
  for(const value of [undefined,null,'2026-02-30','invalid','2026-6-16']){
    assert.deepEqual(dashboardSchedule(value,now),{day:'2026-06-16',mode:'today'});
  }
});
