import { sql } from "drizzle-orm";
import { db } from "./client";

async function main() {
  await db.execute(
    sql`insert into users (email,name) values ('dev@local','Dev User') on conflict do nothing`
  );
  console.log("seed ok");
  process.exit(0);
}
main();
