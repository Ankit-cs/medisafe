import mongoose from 'mongoose';
import Medicine from '../models/Medicine.js';
import { httpError, isDateOnly, medicineInput } from '../utils/validation.js';

// Never accept user IDs, status, or update operators from the client.
function owned(req) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) throw httpError(400, 'Invalid medicine ID.');
  return { _id: req.params.id, user: req.userId };
}
function found(doc) {
  if (!doc) throw httpError(404, 'Medicine not found.');
  return doc;
}
function publicMedicine(doc) {
  return {
    _id: doc._id.toString(), medicineName: doc.medicineName, dosage: doc.dosage,
    date: doc.date.toISOString().slice(0, 10), time: doc.time, notes: doc.notes, status: doc.status
  };
}
export async function list(req, res) {
  const filter = { user: req.userId };
  if (req.query.date !== undefined) {
    if (!isDateOnly(req.query.date)) throw httpError(400, 'Invalid date filter.');
    filter.date = new Date(req.query.date + 'T00:00:00.000Z');
  }
  const docs = await Medicine.find(filter).sort({ date: 1, time: 1, _id: 1 });
  res.json(docs.map(publicMedicine));
}
export async function create(req, res) {
  const doc = await Medicine.create({ ...medicineInput(req.body), user: req.userId, status: 'Pending' });
  res.status(201).json(publicMedicine(doc));
}
export async function get(req, res) {
  res.json(publicMedicine(found(await Medicine.findOne(owned(req)))));
}
export async function update(req, res) {
  const doc = await Medicine.findOneAndUpdate(owned(req), { $set: medicineInput(req.body) }, { returnDocument: 'after', runValidators: true });
  res.json(publicMedicine(found(doc)));
}
export async function markTaken(req, res) {
  const doc = await Medicine.findOneAndUpdate(owned(req), { $set: { status: 'Taken' } }, { returnDocument: 'after', runValidators: true });
  res.json(publicMedicine(found(doc)));
}
export async function remove(req, res) {
  found(await Medicine.findOneAndDelete(owned(req)));
  res.status(204).end();
}
