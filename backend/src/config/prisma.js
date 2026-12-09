import { PrismaClient } from "@prisma/client";

// One shared client for the whole app
const prisma = new PrismaClient();

export default prisma;