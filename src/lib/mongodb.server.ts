import { MongoClient, ObjectId } from "mongodb";
import { supabase } from "@/integrations/supabase/client";

// MONGODB_URI can be supplied in .env
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.50.1:27017/taskflow";

let client: MongoClient | null = null;
let dbConnected = false;

async function getMongoDb() {
  if (dbConnected && client) {
    return client.db();
  }

  try {
    client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 2000, // Quick timeout so fallback fires fast if offline
    });
    await client.connect();
    dbConnected = true;
    console.log("Connected to MongoDB successfully!");
    return client.db();
  } catch (err) {
    console.warn("MongoDB connection failed or URI not configured. Falling back to Supabase:", err);
    return null;
  }
}

// ─── EMPLOYEES DB OPERATIONS ───

export async function dbFetchEmployees() {
  const db = await getMongoDb();
  if (db) {
    const coll = db.collection("employees");
    const cursor = coll.find({}).sort({ created_at: -1 });
    const docs = await cursor.toArray();
    return docs.map((d) => ({
      id: d._id.toString(),
      name: d.name,
      email: d.email,
      created_at: d.created_at,
    }));
  }

  // Fallback to Supabase
  const { data, error } = await supabase
    .from("employees")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function dbCreateEmployee(name: string, email: string) {
  const db = await getMongoDb();
  if (db) {
    const coll = db.collection("employees");
    await coll.insertOne({
      name,
      email,
      created_at: new Date().toISOString(),
    });
    return;
  }

  // Fallback to Supabase
  const { error } = await supabase.from("employees").insert({ name, email });
  if (error) throw error;
}

export async function dbDeleteEmployee(id: string) {
  const db = await getMongoDb();
  if (db) {
    const coll = db.collection("employees");
    const tasksColl = db.collection("tasks");

    // Delete employee
    await coll.deleteOne({ _id: new ObjectId(id) });
    // Nullify assigned tasks
    await tasksColl.updateMany({ employee_id: id }, { $set: { employee_id: null } });
    return;
  }

  // Fallback to Supabase
  const { error } = await supabase.from("employees").delete().eq("id", id);
  if (error) throw error;
}

// ─── TASKS DB OPERATIONS ───

export async function dbFetchTasks() {
  const db = await getMongoDb();
  if (db) {
    const coll = db.collection("tasks");
    const cursor = coll.find({}).sort({ created_at: -1 });
    const docs = await cursor.toArray();
    return docs.map((d) => ({
      id: d._id.toString(),
      title: d.title,
      description: d.description,
      employee_id: d.employee_id,
      status: d.status,
      priority: d.priority,
      due_date: d.due_date,
      created_at: d.created_at,
    }));
  }

  // Fallback to Supabase
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function dbCreateTask(task: {
  title: string;
  description: string;
  employee_id: string | null;
  status: string;
  priority: string;
  due_date: string | null;
}) {
  const db = await getMongoDb();
  if (db) {
    const coll = db.collection("tasks");
    await coll.insertOne({
      ...task,
      created_at: new Date().toISOString(),
    });
    return;
  }

  // Fallback to Supabase
  const { error } = await supabase.from("tasks").insert(task);
  if (error) throw error;
}

export async function dbUpdateTaskStatus(id: string, status: string) {
  const db = await getMongoDb();
  if (db) {
    const coll = db.collection("tasks");
    await coll.updateOne({ _id: new ObjectId(id) }, { $set: { status } });
    return;
  }

  // Fallback to Supabase
  const { error } = await supabase.from("tasks").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function dbUpdateTaskPriority(id: string, priority: string) {
  const db = await getMongoDb();
  if (db) {
    const coll = db.collection("tasks");
    await coll.updateOne({ _id: new ObjectId(id) }, { $set: { priority } });
    return;
  }

  // Fallback to Supabase
  const { error } = await supabase.from("tasks").update({ priority }).eq("id", id);
  if (error) throw error;
}

export async function dbDeleteTask(id: string) {
  const db = await getMongoDb();
  if (db) {
    const coll = db.collection("tasks");
    await coll.deleteOne({ _id: new ObjectId(id) });
    return;
  }

  // Fallback to Supabase
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) throw error;
}

// ─── AUTH DB OPERATIONS ───

export async function dbRegisterUser(email: string, pass: string, name: string) {
  const db = await getMongoDb();
  if (!db) {
    throw new Error("Cannot sign up: MongoDB is offline or not configured in .env");
  }

  const coll = db.collection("users");
  const existing = await coll.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new Error("Email already registered");
  }

  const bcrypt = await import("bcryptjs");
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(pass, salt);

  const result = await coll.insertOne({
    name,
    email: email.toLowerCase(),
    passwordHash,
    created_at: new Date().toISOString(),
  });

  return {
    id: result.insertedId.toString(),
    email: email.toLowerCase(),
    name,
  };
}

export async function dbLoginUser(email: string, pass: string) {
  const db = await getMongoDb();
  if (!db) {
    throw new Error("Cannot login: MongoDB is offline or not configured in .env");
  }

  const coll = db.collection("users");
  const user = await coll.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new Error("Invalid email or password");
  }

  const bcrypt = await import("bcryptjs");
  const isMatch = await bcrypt.compare(pass, user.passwordHash);
  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  return {
    id: user._id.toString(),
    email: user.email,
    name: user.name,
  };
}

