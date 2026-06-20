import mongoose, { Schema, Document } from "mongoose";

/** MongoDB schemas — ready to wire up when MONGODB_URI is set */

export interface IProgram extends Document {
  name: string;
  description: string;
  lead: string;
  activeProjects: number;
  totalProjects: number;
  totalDonations: number;
  status: "Active" | "Inactive";
  visibility: "Partner" | "Internal";
}

const programSchema = new Schema<IProgram>(
  {
    name: { type: String, required: true },
    description: String,
    lead: String,
    activeProjects: { type: Number, default: 0 },
    totalProjects: { type: Number, default: 0 },
    totalDonations: { type: Number, default: 0 },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    visibility: { type: String, enum: ["Partner", "Internal"], default: "Partner" },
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
}

const projectSchema = new Schema<IProject>(
  {
    category: String,
    title: { type: String, required: true },
    location: String,
    status: { type: String, enum: ["Planned", "In Progress", "Completed"], default: "Planned" },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    target: { type: Number, default: 0 },
    received: { type: Number, default: 0 },
    used: { type: Number, default: 0 },
    visibility: { type: String, enum: ["Partner", "Internal"], default: "Partner" },
    latestUpdate: String,
  },
  { timestamps: true }
);

export const Project = mongoose.models.Project || mongoose.model<IProject>("Project", projectSchema);

export interface IOrganization extends Document {
  name: string;
  website: string;
  email: string;
  phone: string;
  address: string;
  logoUrl?: string;
}

const orgSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true },
    website: String,
    email: String,
    phone: String,
    address: String,
    logoUrl: String,
  },
  { timestamps: true }
);

export const Organization = mongoose.models.Organization || mongoose.model<IOrganization>("Organization", orgSchema);
