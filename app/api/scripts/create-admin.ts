import bcrypt from "bcryptjs";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { env } from "../config/env";
import { UserModel } from "../modules/users/model";
import { emailSchema, passwordSchema } from "../validators/password";

/**
 * Create the first admin account.
 *
 * Usage:
 *   Set ADMIN_EMAIL, ADMIN_PASSWORD, and optionally ADMIN_NAME in the root .env
 *   Then run: npm run create-admin --workspace @abhishek/api
 *
 * Safety:
 * - No default password.
 * - Refuses to run when an admin account already exists.
 * - Refuses duplicate emails.
 * - Never prints the password or hash.
 */
async function main() {
  const emailResult = emailSchema.safeParse(env.ADMIN_EMAIL ?? "");
  if (!emailResult.success) {
    console.error("Set a valid ADMIN_EMAIL in the root .env file.");
    process.exit(1);
  }

  const passwordResult = passwordSchema.safeParse(env.ADMIN_PASSWORD ?? "");
  if (!passwordResult.success) {
    console.error("ADMIN_PASSWORD does not meet the password policy:");
    for (const issue of passwordResult.error.issues) {
      console.error(`- ${issue.message}`);
    }
    process.exit(1);
  }

  const email = emailResult.data;
  const password = passwordResult.data;
  const name = env.ADMIN_NAME?.trim() || "Administrator";

  await connectDatabase();

  try {
    const existingAdmin = await UserModel.countDocuments({ role: "admin" }).exec();
    if (existingAdmin > 0) {
      console.log(
        "An admin account already exists. No new account was created.",
      );
      return;
    }

    const existingUser = await UserModel.findOne({ email }).lean().exec();
    if (existingUser) {
      console.log(
        "An account with this email already exists. No new account was created.",
      );
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await UserModel.create({
      email,
      name,
      passwordHash,
      role: "admin",
      isActive: true,
    });

    console.log(`Admin account created for ${email}.`);
  } finally {
    await disconnectDatabase();
  }
}

main().catch(async (error) => {
  console.error("Admin initialization failed:", error instanceof Error ? error.message : "Unknown error");
  await disconnectDatabase().catch(() => undefined);
  process.exit(1);
});
