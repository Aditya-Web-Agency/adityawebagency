import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../data");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function getFilePath(name) {
  return path.join(DATA_DIR, `${name.toLowerCase()}.json`);
}

function readCollection(name) {
  ensureDir();
  const filePath = getFilePath(name);
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCollection(name, docs) {
  ensureDir();
  const filePath = getFilePath(name);
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(docs, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
}

function clone(val) {
  return val === undefined ? undefined : JSON.parse(JSON.stringify(val));
}

function getNested(obj, dotPath) {
  return dotPath.split(".").reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}

function matchesCondition(docValue, cond) {
  if (cond instanceof RegExp) return cond.test(String(docValue ?? ""));
  if (cond && typeof cond === "object" && !Array.isArray(cond) && !(cond instanceof Date)) {
    return Object.entries(cond).every(([op, target]) => {
      if (op === "$eq") return docValue === target;
      if (op === "$ne") return docValue !== target;
      if (op === "$in") return Array.isArray(target) && target.includes(docValue);
      if (op === "$nin") return Array.isArray(target) && !target.includes(docValue);
      if (op === "$gte") return docValue >= target;
      if (op === "$gt") return docValue > target;
      if (op === "$lte") return docValue <= target;
      if (op === "$lt") return docValue < target;
      if (op === "$regex") {
        const flags = cond.$options || "";
        return new RegExp(target, flags).test(String(docValue ?? ""));
      }
      if (op === "$options") return true;
      return true;
    });
  }
  if (Array.isArray(docValue)) return docValue.includes(cond);
  return docValue === cond;
}

function matchesQuery(doc, query = {}) {
  if (!query || Object.keys(query).length === 0) return true;
  return Object.entries(query).every(([key, value]) => {
    if (key === "$or" && Array.isArray(value)) {
      return value.some((sub) => matchesQuery(doc, sub));
    }
    if (key === "$and" && Array.isArray(value)) {
      return value.every((sub) => matchesQuery(doc, sub));
    }
    const docVal = getNested(doc, key);
    return matchesCondition(docVal, value);
  });
}

function applySelect(doc, selectStr) {
  if (!doc || !selectStr) return doc;
  const tokens = String(selectStr).trim().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return doc;
  const isExclusion = tokens.every((t) => t.startsWith("-"));
  if (isExclusion) {
    const out = clone(doc);
    for (const t of tokens) {
      delete out[t.slice(1)];
    }
    return out;
  }
  const out = { _id: doc._id };
  for (const t of tokens) {
    const key = t.replace(/^\+/, "");
    if (key in doc) out[key] = clone(doc[key]);
  }
  return out;
}

function sortDocs(docs, sortSpec) {
  if (!sortSpec) return docs;
  const entries =
    typeof sortSpec === "string"
      ? sortSpec
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((token) =>
            token.startsWith("-") ? [token.slice(1), -1] : [token, 1]
          )
      : Object.entries(sortSpec);

  return [...docs].sort((a, b) => {
    for (const [field, dir] of entries) {
      const av = getNested(a, field);
      const bv = getNested(b, field);
      if (av === bv) continue;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (av < bv) return dir === -1 || dir === "desc" ? 1 : -1;
      if (av > bv) return dir === -1 || dir === "desc" ? -1 : 1;
    }
    return 0;
  });
}

function applyUpdate(doc, update) {
  const next = clone(doc);
  const hasOperator = Object.keys(update).some((k) => k.startsWith("$"));
  if (!hasOperator) {
    Object.assign(next, clone(update));
  } else {
    if (update.$set) Object.assign(next, clone(update.$set));
    if (update.$inc) {
      for (const [k, v] of Object.entries(update.$inc)) {
        next[k] = Number(next[k] || 0) + Number(v);
      }
    }
    if (update.$push) {
      for (const [k, v] of Object.entries(update.$push)) {
        if (!Array.isArray(next[k])) next[k] = [];
        next[k].push(clone(v));
      }
    }
    if (update.$addToSet) {
      for (const [k, v] of Object.entries(update.$addToSet)) {
        if (!Array.isArray(next[k])) next[k] = [];
        if (!next[k].includes(v)) next[k].push(clone(v));
      }
    }
    if (update.$pull) {
      for (const [k, v] of Object.entries(update.$pull)) {
        if (Array.isArray(next[k])) {
          next[k] = next[k].filter((item) => item !== v);
        }
      }
    }
  }
  next.updatedAt = new Date().toISOString();
  return next;
}

class QueryBuilder {
  constructor(executor) {
    this._executor = executor;
    this._sort = null;
    this._limit = null;
    this._select = null;
  }
  sort(spec) {
    this._sort = spec;
    return this;
  }
  limit(n) {
    this._limit = n;
    return this;
  }
  select(spec) {
    this._select = spec;
    return this;
  }
  lean() {
    return this;
  }
  then(onFulfilled, onRejected) {
    return Promise.resolve()
      .then(() => this._executor({ sort: this._sort, limit: this._limit, select: this._select }))
      .then(onFulfilled, onRejected);
  }
  catch(onRejected) {
    return this.then(undefined, onRejected);
  }
}

export function createJsonModel(name, defaultsFactory = () => ({})) {
  const buildDoc = (data) => {
    const now = new Date().toISOString();
    const defaults = defaultsFactory();
    return {
      _id: data._id ? String(data._id) : crypto.randomBytes(12).toString("hex"),
      ...clone(defaults),
      ...clone(data),
      createdAt: data.createdAt || now,
      updatedAt: data.updatedAt || now,
    };
  };

  return {
    find(query = {}) {
      return new QueryBuilder(({ sort, limit, select }) => {
        let rows = readCollection(name).filter((doc) => matchesQuery(doc, query));
        rows = sortDocs(rows, sort);
        if (typeof limit === "number") rows = rows.slice(0, limit);
        if (select) rows = rows.map((d) => applySelect(d, select));
        return rows.map(clone);
      });
    },
    findOne(query = {}) {
      return new QueryBuilder(({ sort, select }) => {
        let rows = readCollection(name).filter((doc) => matchesQuery(doc, query));
        rows = sortDocs(rows, sort);
        const found = rows[0] || null;
        if (!found) return null;
        return select ? applySelect(found, select) : clone(found);
      });
    },
    findById(id) {
      return new QueryBuilder(({ select }) => {
        if (!id) return null;
        const found = readCollection(name).find((doc) => String(doc._id) === String(id)) || null;
        if (!found) return null;
        return select ? applySelect(found, select) : clone(found);
      });
    },
    async create(data) {
      const rows = readCollection(name);
      if (Array.isArray(data)) {
        const created = data.map(buildDoc);
        rows.push(...created);
        writeCollection(name, rows);
        return created.map(clone);
      }
      const doc = buildDoc(data);
      rows.push(doc);
      writeCollection(name, rows);
      return clone(doc);
    },
    async insertMany(items) {
      return this.create(items);
    },
    async findByIdAndUpdate(id, update, options = {}) {
      const rows = readCollection(name);
      const idx = rows.findIndex((doc) => String(doc._id) === String(id));
      if (idx === -1) return null;
      const before = clone(rows[idx]);
      const after = applyUpdate(rows[idx], update);
      rows[idx] = after;
      writeCollection(name, rows);
      return options.new ? clone(after) : before;
    },
    async findOneAndUpdate(query, update, options = {}) {
      const rows = readCollection(name);
      const idx = rows.findIndex((doc) => matchesQuery(doc, query));
      if (idx === -1) {
        if (options.upsert) {
          const created = buildDoc(applyUpdate({ ...query }, update));
          rows.push(created);
          writeCollection(name, rows);
          return clone(created);
        }
        return null;
      }
      const before = clone(rows[idx]);
      const after = applyUpdate(rows[idx], update);
      rows[idx] = after;
      writeCollection(name, rows);
      return options.new ? clone(after) : before;
    },
    async findByIdAndDelete(id) {
      const rows = readCollection(name);
      const idx = rows.findIndex((doc) => String(doc._id) === String(id));
      if (idx === -1) return null;
      const [removed] = rows.splice(idx, 1);
      writeCollection(name, rows);
      return clone(removed);
    },
    async deleteMany(query = {}) {
      const rows = readCollection(name);
      const kept = rows.filter((doc) => !matchesQuery(doc, query));
      const deletedCount = rows.length - kept.length;
      writeCollection(name, kept);
      return { deletedCount };
    },
    async countDocuments(query = {}) {
      return readCollection(name).filter((doc) => matchesQuery(doc, query)).length;
    },
  };
}
