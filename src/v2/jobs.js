/**
 * Job system: random extraction from unlocked pool.
 * Each job type has symbol count and variable reward (±~15%).
 */

/** Reward step for random variance. */
const REWARD_STEP = 5;

/** All job types. rewardMin/rewardMax define the range. */
export const JOB_TYPES = [
  { id: 'mail_t1', variant: 'mail', label: 'MAIL T1', symbols: 1, rewardMin: 40,  rewardMax: 60,   prefix: 'MAIL_SERVER' },
  { id: 'mail_t2', variant: 'mail', label: 'MAIL T2', symbols: 2, rewardMin: 170, rewardMax: 230,  prefix: 'MAIL_SERVER' },
  { id: 'web_2',   variant: 'web',  label: 'WEB',     symbols: 2, rewardMin: 300, rewardMax: 400,  prefix: 'WEB_SERVER' },
  { id: 'web_3',   variant: 'web',  label: 'WEB',     symbols: 3, rewardMin: 520, rewardMax: 680,  prefix: 'WEB_SERVER' },
  { id: 'dns_3',   variant: 'dns',  label: 'DNS',     symbols: 3, rewardMin: 610, rewardMax: 790,  prefix: 'DNS_SERVER' },
  { id: 'dns_4',   variant: 'dns',  label: 'DNS',     symbols: 4, rewardMin: 870, rewardMax: 1130, prefix: 'DNS_SERVER' },
];

/**
 * Roll a random reward for a job type (stepped by REWARD_STEP).
 * @param {object} jobType
 * @returns {number}
 */
export function rollReward(jobType) {
  const steps = (jobType.rewardMax - jobType.rewardMin) / REWARD_STEP;
  return jobType.rewardMin + Math.floor(Math.random() * (steps + 1)) * REWARD_STEP;
}

/** Lookup a job type by id. */
export function getJobType(id) {
  return JOB_TYPES.find((j) => j.id === id);
}

/**
 * Build the available job pool based on day and upgrades.
 * @param {number} day
 * @param {object} upgrades - { webAccess, dnsAccess, ... }
 * @returns {object[]} Array of job type entries
 */
export function buildJobPool(day, upgrades) {
  const pool = [];
  pool.push(getJobType('mail_t1'));
  if (day >= 2) pool.push(getJobType('mail_t2'));
  if (upgrades.webAccess) {
    pool.push(getJobType('web_2'));
    pool.push(getJobType('web_3'));
  }
  if (upgrades.dnsAccess) {
    pool.push(getJobType('dns_3'));
    pool.push(getJobType('dns_4'));
  }
  return pool;
}

/**
 * Pick a random job from the pool.
 * @param {object[]} pool
 * @param {string} [prevId] - Previous job id to avoid repeats
 * @returns {object} { type, name } where type is a JOB_TYPE entry
 */
export function pickRandomJob(pool, prevId) {
  let pick;
  if (pool.length <= 1) {
    pick = pool[0];
  } else {
    do {
      pick = pool[Math.floor(Math.random() * pool.length)];
    } while (pick.id === prevId && pool.length > 1);
  }
  const num = String(Math.floor(Math.random() * 99) + 1).padStart(2, '0');
  return {
    type: pick,
    name: `${pick.prefix}_${num}`,
  };
}
