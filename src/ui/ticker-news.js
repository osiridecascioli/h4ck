/**
 * News pool for the ticker: static background news + dynamic templates.
 */
import { STATIC_NEWS } from './ticker-news-static.js';
export { STATIC_NEWS };

/** Dynamic news templates — keyed by result then variant. */
const TEMPLATES = {
  success: {
    mail: [
      '{target} BREACH — THOUSANDS OF PRIVATE EMAILS LEAKED ON FORUM',
      'EMPLOYEES AT {target} REPORT RECEIVING EMAILS "FROM THE CEO" ASKING FOR WIRE TRANSFERS',
      'COMPANY CONFIRMS {target} COMPROMISED — "WE ARE INVESTIGATING THE EXTENT"',
      'LEAKED EMAILS FROM {target} REVEAL EXECUTIVE SALARY DATA — UNION RESPONDS',
      '{target} USERS URGED TO CHANGE PASSWORDS IMMEDIATELY',
    ],
    web: [
      '{target} DEFACED — VISITORS GREETED BY SKULL AND CROSSBONES',
      'CRYPTOMINER FOUND ON {target} — VISITORS\' CPUS HIJACKED FOR DAYS',
      '{target} INJECTED WITH SEO SPAM — PAGES NOW LINK TO OFFSHORE PHARMACIES',
      '{target} VISITORS REDIRECTED TO PHISHING CLONE — CREDENTIALS HARVESTED',
      'FULL DATABASE DUMP FROM {target} POSTED ON DARKNET — 2M USER RECORDS',
      '{target} NOW DISTRIBUTING MALWARE VIA FAKE SOFTWARE UPDATE PROMPT',
      '{target} ADMIN PANEL EXPOSED — DEFAULT CREDENTIALS STILL SET',
      'BACKDOOR INSTALLED ON {target} — ATTACKER HAD ACCESS FOR WEEKS',
      'CUSTOMERS REPORT FRAUDULENT CHARGES AFTER {target} PAYMENT DATA THEFT',
      '{target} CASINO REDIRECT: VISITORS SEE SLOT MACHINES INSTEAD OF HOMEPAGE',
    ],
    dns: [
      'MILLIONS UNABLE TO ACCESS WEBSITES AFTER {target} POISONED',
      'USERS REDIRECTED TO FAKE BANKING SITES — {target} HIJACK SUSPECTED',
      'ISP BLAMES {target} OUTAGE ON "ROUTINE MAINTENANCE" — EXPERTS DISAGREE',
      '{target} COMPROMISED — TRAFFIC REROUTED FOR 47 MINUTES',
      'PHISHING SPIKE REPORTED AFTER {target} MANIPULATION',
    ],
  },
  fail: {
    mail: [
      'SUSPICIOUS ACCESS ATTEMPT ON {target} — SECURITY TEAM ALERTED',
      '{target} INTRUSION ATTEMPT BLOCKED — CREDENTIALS ROTATED',
      'UNAUTHORIZED LOGIN DETECTED ON {target} — IP LOGGED AND REPORTED',
      '{target} ADMIN: "SOMEONE TRIED TO GET IN — WE CAUGHT IT"',
    ],
    web: [
      'INTRUSION DETECTED ON {target} — FIREWALL RULES UPDATED',
      '{target} SECURITY SCAN TRIGGERED — AUTOMATED LOCKDOWN ENGAGED',
      'FAILED BREACH ATTEMPT ON {target} — WAF LOGS SHOW PATTERN',
      '{target} INCIDENT RESPONSE TEAM ACTIVATED AFTER PROBE DETECTED',
      '{target} HONEYPOT TRIGGERED — ATTACKER IP SHARED WITH THREAT INTEL FEED',
      'RATE LIMITING KICKED IN ON {target} — BRUTE FORCE ATTEMPT LOGGED',
    ],
    dns: [
      '{target} LOGGED UNAUTHORIZED QUERY — INCIDENT REPORT FILED',
      'ANOMALOUS DNS REQUEST ON {target} — SOURCE IP BLACKLISTED',
      '{target} ADMIN DETECTS TAMPERING ATTEMPT — DNSSEC VERIFIED',
      'SUSPICIOUS ACTIVITY ON {target} — MONITORING ESCALATED',
    ],
  },
  skip: {
    mail: [
      'ANOMALOUS TRAFFIC NEAR {target} — MONITORING INCREASED',
      '{target} LOGS SHOW BRIEF UNAUTHORIZED PROBE — "PROBABLY A SCAN"',
      'UNUSUAL CONNECTION PATTERN ON {target} — NO ACTION TAKEN YET',
    ],
    web: [
      '{target} ADMIN REPORTS BRIEF IRREGULARITY — "PROBABLY NOTHING"',
      'AUTOMATED SCAN DETECTED NEAR {target} — LOGGED BUT NOT ESCALATED',
      '{target} TRAFFIC ANOMALY LASTED 12 SECONDS — CAUSE UNKNOWN',
      '{target} ACCESS LOG SHOWS PARTIAL RECON — NO EXPLOITATION ATTEMPT',
      'CDN FLAGGED UNUSUAL PATTERN ON {target} — AUTO-CLEARED AFTER 30S',
      '{target} BOT FILTER TRIGGERED BRIEFLY — "LIKELY FALSE POSITIVE"',
    ],
    dns: [
      'UNUSUAL LATENCY SPIKE ON {target} — CAUSE UNKNOWN',
      '{target} RESOLVER LOGGED ODD QUERY PATTERN — FLAGGED FOR REVIEW',
      'BRIEF DISRUPTION ON {target} — "COULD BE NORMAL JITTER"',
    ],
  },
};

// Keep old export name for backwards compat
export const DYNAMIC_TEMPLATES = TEMPLATES.success;

/** Track last used template index per key to avoid repeats. */
const lastUsed = {};

/**
 * Pick a random news from the dynamic pool (no consecutive repeats).
 * @param {string} variantId - 'mail' | 'web' | 'dns'
 * @param {string} targetName - Target name to inject
 * @param {'success'|'fail'|'skip'} [result='success']
 * @returns {string|null}
 */
export function makeDynamicNews(variantId, targetName, result = 'success') {
  const byVariant = TEMPLATES[result];
  if (!byVariant) return null;
  const pool = byVariant[variantId];
  if (!pool || pool.length === 0) return null;
  const key = `${result}:${variantId}`;
  let idx;
  do {
    idx = Math.floor(Math.random() * pool.length);
  } while (idx === lastUsed[key] && pool.length > 1);
  lastUsed[key] = idx;
  return pool[idx].replace(/\{target\}/g, targetName.toUpperCase());
}
