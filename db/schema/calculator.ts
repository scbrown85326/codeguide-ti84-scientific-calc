import { pgTable, text, timestamp, index } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const calculationHistory = pgTable("calculation_history", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  expression: text("expression").notNull(),
  result: text("result").notNull(),
  mode: text("mode").notNull().$type<"DEG" | "RAD">(),
  createdAt: timestamp("created_at")
    .$defaultFn(() => new Date())
    .notNull(),
});

// Create indexes for performance
export const calculationHistoryIndexes = {
  userIdIndex: index("calculation_history_user_id_idx").on(calculationHistory.userId),
  createdAtIndex: index("calculation_history_created_at_idx").on(calculationHistory.createdAt),
  userCreatedAtIndex: index("calculation_history_user_created_idx").on(calculationHistory.userId, calculationHistory.createdAt),
};