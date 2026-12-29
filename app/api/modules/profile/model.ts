import { model, models, Schema, type InferSchemaType, type Model } from "mongoose";

export const AVAILABILITY_STATUSES = ["available", "open_to_work", "not_available"] as const;

const socialSchema = new Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    href: { type: String, required: true, trim: true, maxlength: 500 },
    platform: {
      type: String,
      enum: ["github", "linkedin", "x", "mail", "website"],
      required: true,
    },
  },
  { _id: false },
);

const aboutSchema = new Schema(
  {
    introduction: { type: String, default: "", maxlength: 5000 },
    background: { type: String, default: "", maxlength: 5000 },
    developmentInterests: { type: String, default: "", maxlength: 5000 },
    technicalInterests: { type: String, default: "", maxlength: 5000 },
    careerGoals: { type: String, default: "", maxlength: 5000 },
    journey: { type: String, default: "", maxlength: 5000 },
  },
  { _id: false },
);

const profileSchema = new Schema(
  {
    key: { type: String, unique: true, default: "main", immutable: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    shortBio: { type: String, default: "", maxlength: 600 },
    location: { type: String, default: "", trim: true, maxlength: 120 },
    email: { type: String, default: "", trim: true, lowercase: true, maxlength: 254 },
    availability: {
      type: String,
      enum: AVAILABILITY_STATUSES,
      default: "available",
    },
    resumeInfo: { type: String, default: "", maxlength: 2000 },
    profileImage: { type: String, default: "", maxlength: 500 },
    socials: { type: [socialSchema], default: [] },
    about: { type: aboutSchema, default: () => ({}) },
  },
  { timestamps: true, versionKey: false },
);

export type Profile = InferSchemaType<typeof profileSchema>;
export const ProfileModel: Model<Profile> =
  (models.Profile as Model<Profile>) ?? model<Profile>("Profile", profileSchema);
