import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';

const DATA_PATH = path.resolve(process.cwd(), 'src/data/state-secretaries.json');
const DOC_ZIP_URL = 'https://data.rada.gov.ua/ogd/zak/laws/data/csv/doc.zip';
const USER_AGENT = 'OpenData';

const args = process.argv.slice(2);
const cacheIdx = args.indexOf('--cache');
const cacheZipPath = cacheIdx !== -1 ? args[cacheIdx + 1] : null;
const dryRun = args.includes('--dry-run');
const skipTexts = args.includes('--skip-texts');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getKyivHour() {
  const str = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Kyiv',
    hour: '2-digit',
    hour12: false,
  }).format(new Date());
  return Number.parseInt(str, 10);
}

/**
 * Pure Node minimal ZIP extractor (supports Store and Deflate methods, zero deps).
 * Extracts the first matching file (doc.txt) from a ZIP Buffer.
 */
function extractFileFromZip(buf, targetName) {
  // Find End of Central Directory (EOCD) signature 0x06054b50
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65558); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error('ZIP EOCD signature not found');

  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  const cdEntries = buf.readUInt16LE(eocdOffset + 10);

  let pos = cdOffset;
  for (let i = 0; i < cdEntries; i++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error('Invalid ZIP central directory header');
    }
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localHeaderOffset = buf.readUInt32LE(pos + 42);
    const name = buf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8');

    if (name === targetName || name.endsWith(`/${targetName}`)) {
      const localNameLen = buf.readUInt16LE(localHeaderOffset + 26);
      const localExtraLen = buf.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + localNameLen + localExtraLen;
      const compData = buf.subarray(dataStart, dataStart + compSize);
      if (method === 0) return compData;
      if (method === 8) return zlib.inflateRawSync(compData);
      throw new Error(`Unsupported ZIP compression method: ${method}`);
    }
    pos += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error(`Entry ${targetName} not found in ZIP`);
}

function fmtIsoDate(yyyymmdd) {
  if (!yyyymmdd || yyyymmdd.length !== 8) return null;
  return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
}

function normalizeApos(str) {
  return String(str || '').replace(/['`ʼ]/g, '’').trim();
}

function parseRegime(text, dateIso) {
  const lower = text.toLowerCase();
  if (
    lower.includes('воєнного стану') ||
    lower.includes('переможця конкурсу') ||
    lower.includes('частиною п’ятою статті 10') ||
    lower.includes("частиною п'ятою статті 10")
  ) {
    return 'martial_law';
  }
  if (
    lower.includes('період дії карантину') ||
    lower.includes('карантину')
  ) {
    return 'quarantine';
  }
  // Appointments from March 2022 onward referencing temporary non-competition law default to martial_law
  if (dateIso >= '2022-05-20' && !lower.includes('повторно') && !lower.includes('перевести')) {
    return 'competition';
  }
  return 'competition';
}

function parseDismissalGround(text) {
  const lower = text.toLowerCase().replace(/['`ʼ]/g, '’');
  if (lower.includes('87-1') || lower.includes('871') || lower.includes('статті 87-1')) {
    return 'art_87_1';
  }
  if (
    lower.includes('переходом на іншу роботу') ||
    lower.includes('пункту 5 частини першої статті 83') ||
    lower.includes('пунктом 5 частини першої статті 83')
  ) {
    return 'transfer';
  }
  if (
    lower.includes('угодою сторін') ||
    lower.includes('пункту 3 частини першої статті 83') ||
    lower.includes('пунктом 3 частини першої статті 83')
  ) {
    return 'agreement';
  }
  if (
    lower.includes('власним бажанням') ||
    lower.includes('пункту 4 частини першої статті 83') ||
    lower.includes('пунктом 4 частини першої статті 83')
  ) {
    return 'voluntary';
  }
  if (
    lower.includes('закінченням строку') ||
    lower.includes('у зв’язку із закінченням строку') ||
    lower.includes('пункту 2 частини першої статті 85') ||
    lower.includes('пунктом 2 частини першої статті 85')
  ) {
    return 'term_end';
  }
  if (
    lower.includes('негативної оцінки') ||
    lower.includes('негативною оцінкою') ||
    lower.includes('отримання негативної оцінки')
  ) {
    return 'negative_eval';
  }
  if (
    lower.includes('дисциплінарного') ||
    lower.includes('порушення присяги') ||
    lower.includes('дисциплінарне стягнення')
  ) {
    return 'disciplinary';
  }
  if (
    lower.includes('станом здоров’я') ||
    lower.includes('неможливості виконання')
  ) {
    return 'health';
  }
  if (
    lower.includes('відкликанням') && lower.includes('військової служби') ||
    lower.includes('подальшого проходження військової служби')
  ) {
    return 'military_service';
  }
  if (
    lower.includes('65-річного віку') ||
    lower.includes('пункту 7 частини першої статті 83') ||
    lower.includes('пунктом 7 частини першої статті 83')
  ) {
    return 'age_65';
  }
  if (
    lower.includes('ліквідацією') ||
    lower.includes('реорганізацією') ||
    lower.includes('скороченням штату')
  ) {
    return 'reorg';
  }
  return 'other';
}

function guessMinistryId(text) {
  const l = text.toLowerCase().replace(/['`ʼ]/g, '’');
  if (l.includes('кабінету міністрів')) return 'kmu';
  if (l.includes('внутрішніх справ')) return 'mvs';
  if (l.includes('оборони')) return 'mod';
  if (l.includes('юстиції')) return 'minjust';
  if (l.includes('молоді та спорту')) return 'mms';
  if (l.includes('культури') || l.includes('інформаційної політики')) return 'mcsc';
  if (l.includes('національної єдності') || l.includes('реінтеграції') || l.includes('внутрішньо переміщених')) {
    if (l.includes('соціальної політики')) return 'msp';
    if (l.includes('розвитку громад') || l.includes('громад, територій')) return 'mtu';
    return 'minre';
  }
  if (l.includes('економіки') || l.includes('економічного розвитку')) return 'meconomy';
  if (l.includes('аграрної політики')) return 'minagro';
  if (l.includes('соціальної політики')) return 'msp';
  if (l.includes('закордонних справ')) return 'mfa';
  if (l.includes('у справах громад, територій та внутрішньо переміщених')) return 'minregion';
  if (l.includes('відновлення') || l.includes('інфраструктури') || l.includes('розвитку громад') || l.includes('регіонального розвитку')) {
    return 'mtu';
  }
  if (l.includes('енергетики')) return 'mev';
  if (l.includes('довкілля') || l.includes('екології')) return 'mepr';
  if (l.includes('освіти і науки')) return 'mon';
  if (l.includes('фінансів')) return 'mof';
  if (l.includes('охорони здоров')) return 'moz';
  if (l.includes('ветеранів')) return 'mva';
  if (l.includes('цифрової трансформації')) return 'thedigital';
  if (l.includes('стратегічних галузей')) return 'mspu';
  return 'other';
}

function guessRoleKind(nazva) {
  const l = nazva.toLowerCase();
  if (l.includes('першим заступником державного секретаря кабінету міністрів') || l.includes('першого заступника державного секретаря кабінету міністрів')) {
    return 'first_deputy_ds_kmu';
  }
  if (l.includes('заступником державного секретаря кабінету міністрів') || l.includes('заступника державного секретаря кабінету міністрів')) {
    return 'deputy_ds_kmu';
  }
  if (l.includes('державним секретарем кабінету міністрів') || l.includes('державного секретаря кабінету міністрів')) {
    return 'ds_kmu';
  }
  return 'ds_ministry';
}

function extractNameFromTitle(nazva) {
  const clean = normalizeApos(nazva);
  // Appointment: Про призначення Прізвище І.П. державним секретарем ...
  let m = clean.match(/Про призначення\s+([А-ЯІЇЄҐа-яіїєґ’\-]+(?:\s+[А-ЯІЇЄҐа-яіїєґ’\-]+)?\s+[А-ЯІЇЄҐ]\.\s*[А-ЯІЇЄҐ]\.?)\s+(?:державним секретарем|першим заступником|заступником)/i);
  if (m) return m[1].replace(/\s+/g, ' ').trim();
  // Dismissal: Про звільнення Прізвище І.П. з посади ...
  m = clean.match(/Про звільнення\s+([А-ЯІЇЄҐа-яіїєґ’\-]+(?:\s+[А-ЯІЇЄҐа-яіїєґ’\-]+)?\s+[А-ЯІЇЄҐ]\.\s*[А-ЯІЇЄҐ]\.?)\s+з посади/i);
  if (m) return m[1].replace(/\s+/g, ' ').trim();
  return null;
}

function extractLastName(shortOrFull) {
  return normalizeApos(shortOrFull).toLowerCase().split(/[\s(]+/)[0];
}

async function fetchActText(nreg, maxRetries = 2) {
  const url = `https://data.rada.gov.ua/laws/show/${encodeURIComponent(nreg)}.txt`;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (res.ok) return await res.text();
    if (res.status === 429 && attempt < maxRetries) {
      console.warn(`HTTP 429 on ${nreg}; waiting 45s before retry ${attempt + 1}/${maxRetries}...`);
      await sleep(45000);
      continue;
    }
    throw new Error(`HTTP ${res.status} for ${nreg}`);
  }
  throw new Error(`Exceeded retries for ${nreg}`);
}

async function downloadDocZip() {
  if (cacheZipPath && fs.existsSync(cacheZipPath)) {
    const stat = fs.statSync(cacheZipPath);
    console.log(`Using cached doc.zip: ${cacheZipPath} (${(stat.size / 1e6).toFixed(1)} MB)`);
    return {
      buffer: fs.readFileSync(cacheZipPath),
      lastModified: stat.mtime.toISOString(),
    };
  }
  console.log(`Downloading ${DOC_ZIP_URL}...`);
  const res = await fetch(DOC_ZIP_URL, { headers: { 'User-Agent': USER_AGENT } });
  if (!res.ok) throw new Error(`Failed to download doc.zip: HTTP ${res.status}`);
  const ab = await res.arrayBuffer();
  const buffer = Buffer.from(ab);
  const lastModified = res.headers.get('last-modified')
    ? new Date(res.headers.get('last-modified')).toISOString()
    : new Date().toISOString();
  console.log(`Downloaded doc.zip: ${(buffer.length / 1e6).toFixed(1)} MB (Last-Modified: ${lastModified})`);
  if (cacheZipPath) {
    fs.writeFileSync(cacheZipPath, buffer);
  } else {
    const tmpPath = path.join(os.tmpdir(), 'rada-doc.zip');
    fs.writeFileSync(tmpPath, buffer);
  }
  return { buffer, lastModified };
}

async function main() {
  if (!fs.existsSync(DATA_PATH)) {
    throw new Error(`Dataset not found at ${DATA_PATH}`);
  }
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

  // Build set of already processed nregs (non-destructive)
  const seenNregs = new Set();
  for (const s of data.secretaries) {
    for (const t of s.terms) {
      if (t.appointNreg) seenNregs.add(t.appointNreg);
      if (t.dismissNreg) seenNregs.add(t.dismissNreg);
    }
  }
  if (Array.isArray(data.meta?.ignoredNregs)) {
    for (const n of data.meta.ignoredNregs) seenNregs.add(n);
  }

  const { buffer, lastModified } = await downloadDocZip();
  const docTxtBuf = extractFileFromZip(buffer, 'doc.txt');
  const docText = new TextDecoder('windows-1251').decode(docTxtBuf);
  const lines = docText.split(/\r?\n/);

  const cutoffDate = (data.meta?.lastSynced || '2024-12-01').replace(/-/g, '');
  // Look back 45 days before lastSynced to catch delayed publications
  const lookbackDate = new Date(
    Date.UTC(
      Number(cutoffDate.slice(0, 4)),
      Number(cutoffDate.slice(4, 6)) - 1,
      Number(cutoffDate.slice(6, 8)) - 45
    )
  )
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, '');

  const newDsActs = [];
  for (const line of lines) {
    if (!line) continue;
    const parts = line.split('\t');
    if (parts.length < 6) continue;
    const [, nreg, nazva, , , organs] = parts;
    const orgMatch = organs.match(/(\d+):(\d{8}):([^|]*)/);
    if (!orgMatch) continue;
    const [, orgid, orgdat] = orgMatch;
    if (orgid !== '2') continue; // Cabinet of Ministers acts only
    if (orgdat < lookbackDate) continue;
    if (seenNregs.has(nreg)) continue;

    const lower = nazva.toLowerCase();
    if (
      (lower.includes('державним секретарем') || lower.includes('державного секретаря')) &&
      (lower.includes('про призначення') || lower.includes('про звільнення')) &&
      !lower.includes('тимчасове покладення') &&
      !lower.includes('виконання обов')
    ) {
      newDsActs.push({ nreg, orgdat, dateIso: fmtIsoDate(orgdat), nazva: normalizeApos(nazva) });
    }
  }

  newDsActs.sort((a, b) => a.orgdat.localeCompare(b.orgdat) || a.nreg.localeCompare(b.nreg));
  console.log(`Found ${newDsActs.length} new DS act(s) since ${fmtIsoDate(lookbackDate)}.`);

  let addedAppointments = 0;
  let addedDismissals = 0;
  let fetchedTexts = 0;

  for (const act of newDsActs) {
    let text = '';
    if (!skipTexts) {
      if (fetchedTexts > 0) {
        const kyivHour = getKyivHour();
        await sleep(kyivHour >= 8 && kyivHour < 20 ? 15000 : 2000);
      }
      try {
        text = await fetchActText(act.nreg);
        fetchedTexts++;
      } catch (err) {
        console.warn(`Warning: failed to fetch text for ${act.nreg}: ${err.message}`);
      }
    }

    const shortName = extractNameFromTitle(act.nazva);
    if (!shortName) {
      console.warn(`Skipping unrecognized title format: ${act.nreg} — ${act.nazva}`);
      continue;
    }

    const roleKind = guessRoleKind(act.nazva);
    const scope = roleKind === 'ds_ministry' ? 'ministry' : 'scmu';
    const ministryId = guessMinistryId(act.nazva);
    const isAppoint = act.nazva.toLowerCase().includes('про призначення');
    const isDismiss = act.nazva.toLowerCase().includes('про звільнення');

    // Find matching person by lastName + initials prefix
    const targetLast = extractLastName(shortName);
    let person = data.secretaries.find((s) => {
      const sLast = extractLastName(s.shortName);
      if (sLast !== targetLast) return false;
      const initMatch = shortName.match(/([А-ЯІЇЄҐ])\.\s*[А-ЯІЇЄҐ]?/);
      const sInitMatch = s.shortName.match(/\s([А-ЯІЇЄҐ])\./);
      return !initMatch || !sInitMatch || initMatch[1] === sInitMatch[1];
    });

    if (isAppoint) {
      const regime = parseRegime(text, act.dateIso);
      const roleTitleMatch = act.nazva.match(/Про призначення\s+.+?\s+((?:державним секретарем|першим заступником Державного секретаря|заступником Державного секретаря).+?)(?:\s*$)/i);
      const rawRole = roleTitleMatch ? roleTitleMatch[1] : act.nazva;
      const roleTitle = rawRole
        .replace(/^державним секретарем/i, 'Державний секретар')
        .replace(/^першим заступником Державного секретаря/i, 'Перший заступник Державного секретаря')
        .replace(/^заступником Державного секретаря/i, 'Заступник Державного секретаря')
        .replace(/\s+України$/i, '');

      if (!person) {
        const idSlug = `${shortName}`
          .toLowerCase()
          .replace(/[^a-zа-яіїєґ0-9]+/gi, '-')
          .replace(/^-|-$/g, '');
        person = {
          id: `${idSlug}-${act.orgdat.slice(0, 4)}`,
          fullName: shortName,
          shortName,
          priorApparatus: null,
          note: null,
          terms: [],
        };
        data.secretaries.push(person);
      }

      person.terms.push({
        ministryId,
        scope,
        roleTitle,
        roleKind,
        startDate: act.dateIso,
        endDate: null,
        regime,
        dismissalGround: null,
        appointNreg: act.nreg,
        dismissNreg: null,
        note: null,
      });
      addedAppointments++;
      console.log(`+ APPOINT: ${shortName} (${roleTitle}) [${act.dateIso}] ${act.nreg} regime=${regime}`);
    } else if (isDismiss) {
      const ground = text ? parseDismissalGround(text) : 'other';
      if (person) {
        // Close the most recent open term matching scope & ministryId (or roleKind)
        const openTerm = [...person.terms]
          .reverse()
          .find(
            (t) =>
              t.endDate === null &&
              t.startDate <= act.dateIso &&
              (t.ministryId === ministryId || t.roleKind === roleKind)
          );
        if (openTerm) {
          openTerm.endDate = act.dateIso;
          openTerm.dismissNreg = act.nreg;
          openTerm.dismissalGround = ground;
          addedDismissals++;
          console.log(`+ DISMISS: ${shortName} [${act.dateIso}] ${act.nreg} ground=${ground}`);
        } else {
          console.warn(`No open term matched for dismissal: ${shortName} [${act.dateIso}] ${act.nreg}`);
        }
      } else {
        console.warn(`No person found for dismissal: ${shortName} [${act.dateIso}] ${act.nreg}`);
      }
    }
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  data.meta = {
    ...data.meta,
    lastSynced: todayIso,
    docZipLastModified: lastModified,
  };

  console.log(`Summary: +${addedAppointments} appointments, +${addedDismissals} dismissals, fetchedTexts=${fetchedTexts}`);

  if (!dryRun && (addedAppointments > 0 || addedDismissals > 0)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2) + '\n', 'utf8');
    console.log(`Updated ${DATA_PATH}`);
  } else if (dryRun) {
    console.log('Dry run — no file written.');
  } else {
    console.log('No new State Secretary acts to add.');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
