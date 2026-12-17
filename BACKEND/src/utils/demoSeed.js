import Medicine from '../models/Medicine.js';

const dateKey = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');

const timeKey = (d) =>
  [d.getHours(), d.getMinutes()]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');

function entryAtDayOffset(userId, now, dayOffset, hour, minute, medicineName, dosage, status, notes) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, hour, minute, 0, 0);
  return {
    medicineName,
    dosage,
    date: new Date(dateKey(d) + 'T00:00:00.000Z'),
    time: timeKey(d),
    notes,
    status,
    user: userId,
  };
}

export function buildDemoMedicines(userId, now = new Date()) {
  const todayOffsets = [
    ['Vitamin D3', '1000 IU (1 softgel)', -180, 'Taken', 'Morning with breakfast'],
    ['B-Complex', '1 tablet', -120, 'Taken', 'After breakfast'],
    ['Probiotic Daily', '1 capsule', -90, 'Taken', 'Morning hydration'],
    ['Iron + Folate', '1 tablet', -45, 'Pending', 'Before mid-morning snack'],
    ['Omega-3 Fish Oil', '1000 mg (1 capsule)', -5, 'Pending', 'Due within 15m window'],
    ['Zinc Gluconate', '25 mg (1 tablet)', -1, 'Pending', 'Take with water'],
    ['Calcium Citrate', '500 mg (1 tablet)', 45, 'Pending', 'Afternoon dose'],
    ['CoQ10', '100 mg (1 softgel)', 120, 'Pending', 'With evening meal'],
    ['Magnesium Glycinate', '200 mg (1 capsule)', 240, 'Pending', 'Before sleep'],
  ];

  const todayDocs = todayOffsets.map(([medicineName, dosage, offset, status, notes]) => {
    const moment = new Date(now.getTime() + offset * 60000);
    return {
      medicineName,
      dosage,
      date: new Date(dateKey(moment) + 'T00:00:00.000Z'),
      time: timeKey(moment),
      notes,
      status,
      user: userId,
    };
  });

  // Past 5 days + Tomorrow for rich 7-day analytics, heatmap, and activity feed
  const multiDayDocs = [
    // 5 days ago (3/3 Taken = 100%)
    entryAtDayOffset(userId, now, -5, 8, 30, 'Vitamin D3', '1000 IU', 'Taken', 'Morning routine'),
    entryAtDayOffset(userId, now, -5, 13, 0, 'Omega-3 Fish Oil', '1000 mg', 'Taken', 'With lunch'),
    entryAtDayOffset(userId, now, -5, 21, 0, 'Magnesium Glycinate', '200 mg', 'Taken', 'Evening routine'),
    // 4 days ago (2/3 Taken = 67%)
    entryAtDayOffset(userId, now, -4, 8, 30, 'Vitamin D3', '1000 IU', 'Taken', 'Morning routine'),
    entryAtDayOffset(userId, now, -4, 14, 0, 'Calcium Citrate', '500 mg', 'Pending', 'Missed afternoon dose'),
    entryAtDayOffset(userId, now, -4, 21, 0, 'Magnesium Glycinate', '200 mg', 'Taken', 'Evening routine'),
    // 3 days ago (3/3 Taken = 100%)
    entryAtDayOffset(userId, now, -3, 9, 0, 'B-Complex', '1 tablet', 'Taken', 'After breakfast'),
    entryAtDayOffset(userId, now, -3, 13, 30, 'Omega-3 Fish Oil', '1000 mg', 'Taken', 'With lunch'),
    entryAtDayOffset(userId, now, -3, 21, 30, 'Melatonin', '3 mg', 'Taken', 'Before sleep'),
    // 2 days ago (2/4 Taken = 50%)
    entryAtDayOffset(userId, now, -2, 8, 30, 'Vitamin D3', '1000 IU', 'Taken', 'Morning routine'),
    entryAtDayOffset(userId, now, -2, 12, 30, 'Zinc Gluconate', '25 mg', 'Pending', 'Missed midday dose'),
    entryAtDayOffset(userId, now, -2, 18, 30, 'CoQ10', '100 mg', 'Pending', 'Missed evening dose'),
    entryAtDayOffset(userId, now, -2, 21, 0, 'Magnesium Glycinate', '200 mg', 'Taken', 'Before sleep'),
    // Yesterday (3/4 Taken = 75%)
    entryAtDayOffset(userId, now, -1, 8, 30, 'Vitamin D3', '1000 IU', 'Taken', 'Morning routine'),
    entryAtDayOffset(userId, now, -1, 13, 0, 'Omega-3 Fish Oil', '1000 mg', 'Taken', 'With lunch'),
    entryAtDayOffset(userId, now, -1, 16, 0, 'Iron + Folate', '1 tablet', 'Pending', 'Missed afternoon dose'),
    entryAtDayOffset(userId, now, -1, 21, 0, 'Magnesium Glycinate', '200 mg', 'Taken', 'Before sleep'),
    // Tomorrow (Upcoming)
    entryAtDayOffset(userId, now, 1, 8, 30, 'Vitamin D3', '1000 IU', 'Pending', 'Tomorrow morning'),
    entryAtDayOffset(userId, now, 1, 21, 30, 'Melatonin', '3 mg', 'Pending', 'Tomorrow night'),
  ];

  return [...multiDayDocs, ...todayDocs];
}

export async function ensureDemoMedicines(userId) {
  const count = await Medicine.countDocuments({ user: userId });
  if (count > 10) return;
  if (count > 0) {
    await Medicine.deleteMany({ user: userId });
  }
  await Medicine.insertMany(buildDemoMedicines(userId));
}
