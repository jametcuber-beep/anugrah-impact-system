import { mockData } from "./mockData.js";
import { recalculateDerived } from "../services/business.js";
import {
  Program,
  Project,
  Partner,
  Donation,
  Expense,
  Update,
  Media,
  Receipt,
  Report,
  User,
  Organization,
} from "../models/index.js";

/** Seed demo records once when collections are empty. */
export async function seedIfEmpty(): Promise<void> {
  const programCount = await Program.countDocuments();
  if (programCount > 0) {
    console.log("MongoDB already has data — skipping seed");
    return;
  }

  console.log("Seeding MongoDB with initial demo data…");

  await Program.insertMany(mockData.programs.map(({ id: _id, ...rest }) => rest));
  await Project.insertMany(mockData.projects.map(({ id: _id, ...rest }) => rest));
  await Partner.insertMany(mockData.partners.map(({ id: _id, ...rest }) => rest));
  await Donation.insertMany(
    mockData.donations.map(({ id, ...rest }) => ({ ...rest, code: id }))
  );
  await Expense.insertMany(
    mockData.expenses.map(({ id, ...rest }) => ({ ...rest, code: id }))
  );
  await Update.insertMany(mockData.updates.map(({ id: _id, ...rest }) => rest));
  await Media.insertMany(mockData.media.map(({ id: _id, ...rest }) => rest));
  await Receipt.insertMany(
    mockData.receipts.map(({ id, ...rest }) => ({ ...rest, code: id }))
  );
  await Report.insertMany(mockData.reports.map(({ id: _id, ...rest }) => rest));
  await User.insertMany(mockData.users.map(({ id: _id, ...rest }) => rest));
  await Organization.create(mockData.settings.organization);
  await recalculateDerived();

  console.log("Seed complete");
}
