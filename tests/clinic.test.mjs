import test from 'node:test';
import assert from 'node:assert/strict';
import {slots, book, finish, decode} from '../demo/clinic.mjs';

const day = '2030-06-04', now = new Date(2030,5,4,9,5);
const reserve = (rows=[],p='Demo patient A',d='Dr. Nora') => book(rows,p,d,day,'10:00',now);

test('slots use local clinic hours and exclude elapsed slots',()=>{
  const times=slots(day,now);
  assert.equal(times[0],'09:30'); assert.equal(times.at(-1),'16:30');
  assert.deepEqual(slots('2030-02-31',now),[]);
});
test('a slot cannot overlap for either participant',()=>{
  const rows=reserve();
  assert.throws(()=>reserve(rows,'Demo patient B'));
  assert.throws(()=>reserve(rows,'Demo patient A','Dr. Sami'));
  assert.equal(reserve(rows,'Demo patient B','Dr. Sami').length,2);
});
test('cancellation frees the slot and is final',()=>{
  const rows=reserve(), cancelled=finish(rows,rows[0].id,'Cancelled');
  assert.equal(reserve(cancelled).length,2);
  assert.throws(()=>finish(cancelled,rows[0].id,'Completed'));
});
test('completed visit and note survive storage round trip',()=>{
  const rows=reserve(), done=finish(rows,rows[0].id,'Completed',' Demo follow-up ');
  assert.equal(done[0].note,'Demo follow-up'); assert.deepEqual(decode(JSON.stringify(done)),done);
  assert.throws(()=>finish(done,rows[0].id,'Cancelled'));
});
test('invalid saved data is rejected',()=>{
  assert.deepEqual(decode(null),[]);
  for(const raw of ['{','{}','[{}]']) assert.throws(()=>decode(raw));
});
