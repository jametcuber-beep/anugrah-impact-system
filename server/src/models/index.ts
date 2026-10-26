import mongoose, { Schema, Document } from "mongoose";

/** Serialize Mongo `_id` as string `id` for the client API. */
export function withId<T extends { _id: unknown }>(doc: T): Omit<T, "_id"> & { id: string } {
  const { _id, ...rest } = doc;
  return { ...rest, id: String(_id) };
}

export function withIds<T extends { _id: unknown }>(docs: T[]) {
  return docs.map(withId);
}

const visibilityEnum = ["Partner", "Internal"] as const;
const timelineEnum = ["Historical", "Current", "Planned"] as const;

const revisionSchema = new Schema(
  {
    version: Number,
    at: String,
    timeline: String,
    note: String,
  },
  { _id: false }
);

const recordMetaSchema = {
  recordYear: Number,
  timeline: { type: String, enum: timelineEnum, default: "Current" },
  version: { type: Number, default: 1 },
  revisions: { type: [revisionSchema], default: [] },
};

export interface IProgram extends Document {
  name: string;
  description: string;
  lead: string;
  activeProjects: number;
  totalProjects: number;
  totalDonations: number;
  status: "Active" | "Inactive";
  visibility: "Partner" | "Internal";
  code?: string;
}

const programSchema = new Schema(
  {
    name: { type: String, required: true },
    description: String,
    lead: String,
    activeProjects: { type: Number, default: 0 },
    totalProjects: { type: Number, default: 0 },
    totalDonations: { type: Number, default: 0 },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    visibility: { type: String, enum: visibilityEnum, default: "Partner" },
    code: String,
    ...recordMetaSchema,
  },
  { timestamps: true }
);

export const Program = mongoose.models.Program || mongoose.model<IProgram>("Program", programSchema);

export interface IProject extends Document {
  category: string;
  title: string;
  location: string;
  status: "Planned" | "In Progress" | "Completed";
  progress: number;
  target: number;
  received: number;
  used: number;
  visibility: "Partner" | "Internal";
  latestUpdate: string;
  code?: string;
}

const projectSchema = new Schema(
  {
    category: String,
    title: { type: String, required: true },
    location: String,
    status: { type: String, enum: ["Planned", "In Progress", "Completed"], default: "Planned" },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    target: { type: Number, default: 0 },
    received: { type: Number, default: 0 },
    used: { type: Number, default: 0 },
    visibility: { type: String, enum: visibilityEnum, default: "Partner" },
    latestUpdate: String,
    code: String,
    ...recordMetaSchema,
  },
  { timestamps: true }
);

export const Project = mongoose.models.Project || mongoose.model<IProject>("Project", projectSchema);

export interface IPartner extends Document {
  name: string;
  subName: string;
  type: string;
  email: string;
  phone: string;
  country: string;
  donated: number;
  projects: number;
  loginEnabled: boolean;
  status: string;
  code?: string;
}

const partnerSchema = new Schema(
  {
    name: { type: String, required: true },
    subName: String,
    type: String,
    email: String,
    phone: String,
    country: String,
    donated: { type: Number, default: 0 },
    projects: { type: Number, default: 0 },
    loginEnabled: { type: Boolean, default: false },
    status: { type: String, default: "Active" },
    code: String,
    ...recordMetaSchema,
  },
  { timestamps: true }
);

export const Partner = mongoose.models.Partner || mongoose.model<IPartner>("Partner", partnerSchema);

export interface IDonation extends Document {
  code: string;
  partner: string;
  program: string;
  programSub: string;
  amount: number;
  date: string;
  method: string;
  reference: string;
  status: string;
  receipt: string;
}

const donationSchema = new Schema(
  {
    code: { type: String, required: true },
    partner: String,
    program: String,
    programSub: String,
    amount: { type: Number, default: 0 },
    date: String,
    method: String,
    reference: String,
    status: { type: String, default: "Pending" },
    receipt: { type: String, default: "—" },
    ...recordMetaSchema,
  },
  { timestamps: true }
);

export const Donation = mongoose.models.Donation || mongoose.model<IDonation>("Donation", donationSchema);

export interface IExpense extends Document {
  code: string;
  project: string;
  category: string;
  amount: number;
  date: string;
  vendor: string;
  invoice: string;
  status: string;
  visibility: "Partner" | "Internal";
}

const expenseSchema = new Schema(
  {
    code: { type: String, required: true },
    project: String,
    category: String,
    amount: { type: Number, default: 0 },
    date: String,
    vendor: String,
    invoice: String,
    status: { type: String, default: "Submitted" },
    visibility: { type: String, enum: visibilityEnum, default: "Internal" },
    ...recordMetaSchema,
  },
  { timestamps: true }
);

export const Expense = mongoose.models.Expense || mongoose.model<IExpense>("Expense", expenseSchema);

export interface IUpdate extends Document {
  title: string;
  project: string;
  date: string;
  progress: number;
  status: string;
  visibility: "Partner" | "Internal";
  media: number;
  code?: string;
}

const updateSchema = new Schema(
  {
    title: { type: String, required: true },
    project: String,
    date: String,
    progress: { type: Number, default: 0 },
    status: { type: String, default: "Draft" },
    visibility: { type: String, enum: visibilityEnum, default: "Partner" },
    media: { type: Number, default: 0 },
    code: String,
    ...recordMetaSchema,
  },
  { timestamps: true }
);

export const Update = mongoose.models.Update || mongoose.model<IUpdate>("Update", updateSchema);

export interface IMedia extends Document {
  filename: string;
  project: string;
  date: string;
  category: string;
  visibility: "Partner" | "Internal";
  type: string;
  url?: string;
  code?: string;
}

const mediaSchema = new Schema(
  {
    filename: { type: String, required: true },
    project: String,
    date: String,
    category: String,
    visibility: { type: String, enum: visibilityEnum, default: "Partner" },
    type: { type: String, default: "image" },
    url: String,
    code: String,
    ...recordMetaSchema,
  },
  { timestamps: true }
);

export const Media = mongoose.models.Media || mongoose.model<IMedia>("Media", mediaSchema);

export interface IReceipt extends Document {
  code: string;
  partner: string;
  amount: number;
  donationDate: string;
  project: string;
  status: string;
  generated: string;
  donationCode?: string;
}

const receiptSchema = new Schema(
  {
    code: { type: String, required: true },
    partner: String,
    amount: { type: Number, default: 0 },
    donationDate: String,
    project: String,
    status: { type: String, default: "Generated" },
    generated: String,
    donationCode: String,
    ...recordMetaSchema,
  },
  { timestamps: true }
);

export const Receipt = mongoose.models.Receipt || mongoose.model<IReceipt>("Receipt", receiptSchema);

export interface IReport extends Document {
  title: string;
  type: string;
  partner: string;
  project: string;
  period: string;
  visibility: "Partner" | "Internal";
  status: string;
  code?: string;
}

const reportSchema = new Schema(
  {
    title: { type: String, required: true },
    type: String,
    partner: String,
    project: String,
    period: String,
    visibility: { type: String, enum: visibilityEnum, default: "Partner" },
    status: { type: String, default: "Draft" },
    code: String,
    ...recordMetaSchema,
  },
  { timestamps: true }
);

export const Report = mongoose.models.Report || mongoose.model<IReport>("Report", reportSchema);

export interface IUser extends Document {
  name: string;
  email: string;
  role: string;
  status: string;
  lastLogin: string;
  initials: string;
  passwordHash?: string;
  partnerName?: string;
  phone?: string;
  documentUrl?: string;
  documentName?: string;
  onboarded?: boolean;
  inviteTokenHash?: string;
  inviteExpiresAt?: string;
  tokenPurpose?: string;
}

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    role: String,
    status: { type: String, default: "Active" },
    lastLogin: String,
    initials: String,
    passwordHash: String,
    partnerName: String,
    phone: String,
    documentUrl: String,
    documentName: String,
    onboarded: { type: Boolean, default: false },
    inviteTokenHash: String,
    inviteExpiresAt: String,
    tokenPurpose: String,
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model<IUser>("User", userSchema);

export interface IOrganization extends Document {
  name: string;
  website: string;
  email: string;
  phone: string;
  address: string;
  logoUrl?: string;
  receiptFooter?: string;
  reportFooter?: string;
  defaultVisibility?: string;
  dashboardShowExpenses?: boolean;
}

const orgSchema = new Schema(
  {
    name: { type: String, required: true },
    website: String,
    email: String,
    phone: String,
    address: String,
    logoUrl: String,
    receiptFooter: { type: String, default: "Thank you for partnering with Anugrah Ministries." },
    reportFooter: { type: String, default: "" },
    defaultVisibility: { type: String, default: "Partner" },
    dashboardShowExpenses: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Organization =
  mongoose.models.Organization || mongoose.model<IOrganization>("Organization", orgSchema);
