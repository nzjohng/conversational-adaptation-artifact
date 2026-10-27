
// utils/analysisEngine.js

function coerceDate(v) {
  const d = new Date(v);
  return isNaN(d) ? null : d;
}

function passFilters(row, filters = []) {
  for (const f of filters) {
    const lhs = row[f.field];
    const rhs = f.value;
    switch (f.op) {
      case '==': if (!(lhs === rhs)) return false; break;
      case '!=': if (!(lhs !== rhs)) return false; break;
      case '>': if (!(lhs > rhs)) return false; break;
      case '>=': if (!(lhs >= rhs)) return false; break;
      case '<': if (!(lhs < rhs)) return false; break;
      case '<=': if (!(lhs <= rhs)) return false; break;
      case 'in': if (!Array.isArray(rhs) || !rhs.includes(lhs)) return false; break;
      default: return false;
    }
  }
  return true;
}

function dateTrunc(dateStr, unit) {
  const d = coerceDate(dateStr);
  if (!d) return null;
  if (unit === 'day') return d.toISOString().slice(0,10);
  if (unit === 'week') {
    const dd = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const day = dd.getUTCDay();
    const diff = (day === 0 ? -6 : 1) - day; // Monday start
    dd.setUTCDate(dd.getUTCDate() + diff);
    return dd.toISOString().slice(0,10);
  }
  if (unit === 'month') return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}`;
  if (unit === 'year') return String(d.getUTCFullYear());
  return null;
}

function applyDerive(rows, derive = []) {
  if (!derive.length) return rows;
  return rows.map(r => {
    const out = { ...r };
    for (const d of derive) {
      if (d.fn === 'date_trunc') {
        out[d.name] = dateTrunc(r[d.field], d.unit);
      }
    }
    return out;
  });
}

function groupAndAggregate(rows, groupBy = [], aggs = []) {
  if (!groupBy.length && !aggs.length) return rows;
  const key = (r) => groupBy.map(g=>String(r[g])).join('||');
  const buckets = new Map();
  for (const r of rows) {
    const k = key(r);
    if (!buckets.has(k)) buckets.set(k, { rows: [], sample: r });
    buckets.get(k).rows.push(r);
  }

  const table = [];
  for (const [, { rows: grp, sample }] of buckets) {
    const row = {};
    for (const g of groupBy) row[g] = sample[g];
    for (const a of aggs) {
      const name = a.name;
      if (a.func === 'count') {
        row[name] = grp.length;
      } else {
        const values = grp.map(r => Number(r[a.field])).filter(v => Number.isFinite(v));
        let val = null;
        if (values.length) {
          if (a.func === 'sum') val = values.reduce((x,y)=>x+y,0);
          else if (a.func === 'avg') val = values.reduce((x,y)=>x+y,0)/values.length;
          else if (a.func === 'min') val = Math.min(...values);
          else if (a.func === 'max') val = Math.max(...values);
        } else {
          val = 0;
        }
        row[name] = Number.isFinite(val) ? Number(val.toFixed(2)) : null;
      }
    }
    table.push(row);
  }
  return table;
}

function sortRows(rows, sort = []) {
  if (!sort.length) return rows;
  return [...rows].sort((a,b) => {
    for (const s of sort) {
      const dir = s.dir === 'desc' ? -1 : 1;
      if (a[s.field] < b[s.field]) return -1*dir;
      if (a[s.field] > b[s.field]) return 1*dir;
    }
    return 0;
  });
}

function buildChartData(table, present = []) {
  const chart = present.find(p => p.type === 'chart');
  if (!chart) return null;
  const { x, y } = chart;
  return { kind: chart.kind, x, y, data: table.map(r => ({ [x]: r[x], [y]: r[y] })) };
}

// --- YoY helper ---
function shiftPeriodKey(key, unit) {
  // key is string like YYYY-MM or YYYY-MM-DD
  if (!key) return null;
  if (unit === 'year') {
    const y = parseInt(key, 10);
    return String(y - 1);
  }
  if (unit === 'month') {
    const [y,m] = key.split('-').map(n => parseInt(n,10));
    return `${y-1}-${String(m).padStart(2,'0')}`;
  }
  if (unit === 'day') {
    const d = new Date(key + 'T00:00:00Z');
    if (isNaN(d)) return null;
    d.setUTCFullYear(d.getUTCFullYear() - 1);
    return d.toISOString().slice(0,10);
  }
  return null;
}

function computeYoY(table, plan) {
  // Find time bucket used in group_by that is produced by derive date_trunc
  const derive = plan.derive || [];
  const groupBy = plan.group_by || [];
  const timeDerive = derive.find(d => d.fn === 'date_trunc' && groupBy.includes(d.name));
  if (!timeDerive) return table; // nothing to do
  const unit = timeDerive.unit; // day|week|month|year (we support yoy for year/month/day)
  const yoyAggs = (plan.aggregates || []).filter(a => a.yoy === true);
  if (!yoyAggs.length) return table;

  // Build map from key (group key) -> row
  const otherGroups = groupBy.filter(g => g !== timeDerive.name);
  const keyOf = (row) => otherGroups.map(g => String(row[g])).join('||');

  // For each partition (other group dims), compute mapping from time -> row
  const partitions = new Map();
  for (const row of table) {
    const pkey = keyOf(row);
    if (!partitions.has(pkey)) partitions.set(pkey, new Map());
    partitions.get(pkey).set(String(row[timeDerive.name]), row);
  }

  // For each partition/time, compute YoY deltas for requested aggregates
  for (const [, timeMap] of partitions) {
    for (const [timeKey, curRow] of timeMap) {
      const prevKey = shiftPeriodKey(timeKey, unit);
      const prevRow = prevKey ? timeMap.get(prevKey) : null;
      for (const a of yoyAggs) {
        const col = a.name;
        const outCol = `${col}_yoy_delta`;
        const cur = Number(curRow[col]);
        const prev = prevRow ? Number(prevRow[col]) : null;
        let delta = null;
        if (Number.isFinite(cur) && prev !== null && prev !== 0 && Number.isFinite(prev)) {
          delta = Number((((cur - prev) / prev) * 100).toFixed(2));
        }
        curRow[outCol] = delta; // may be null if undefined
      }
    }
  }
  return table;
}

export function executePlan(plan, rows) {
  // 1) filter
  let data = rows.filter(r => passFilters(r, plan.filters || []));
  // 2) derive
  data = applyDerive(data, plan.derive || []);
  // 3) group & aggregate
  let table0 = groupAndAggregate(data, plan.group_by || [], plan.aggregates || []);
  // 4) YoY (optional)
  table0 = computeYoY(table0, plan);
  // 5) sort
  const table = sortRows(table0, plan.sort || []);
  // 6) present
  const chart = buildChartData(table, plan.present || []);
  return { table, chart };
}